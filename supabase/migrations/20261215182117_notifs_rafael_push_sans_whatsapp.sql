-- 15/12/2026 : Rafael abandonne WhatsApp (CallMeBot en pause). Tous ses messages d'agents
-- passent en notification push JEITINHO (iPhone + Mac) et se lisent en entier sur /messages.
create or replace function public.notify_rafael(msg text)
 returns bigint
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
declare lvl text; rid bigint; admins uuid[]; first_line text;
begin
  if coalesce(msg, '') = '' then return null; end if;
  lvl := case
    when msg ~ '^\s*(URGENT|🚨|⚠️)' then 'urgent'
    when msg ~ '^\s*(📈|💰|🧩|🤝|📘|🧾|📥|🛡️|🎬|🎨|🍾|🌍|✅ Instagram|📸 Aujourd|🗓️ Plan de postage)' then 'semaine'
    else 'jour'
  end;
  insert into rafael_inbox (msg, level, delivered_at)
  values (msg, lvl, case when lvl = 'semaine' then null else now() end)
  returning id into rid;
  if lvl = 'semaine' then return 0; end if;
  select coalesce(array_agg(distinct ur.user_id), '{}') into admins
    from user_roles ur where ur.role::text = 'admin';
  first_line := split_part(msg, E'\n', 1);
  perform public.notify_push(
    admins,
    case when lvl = 'urgent' then 'JEITINHO · urgent' else 'JEITINHO' end,
    left(regexp_replace(case when length(first_line) >= 40 then first_line else msg end, '\s+', ' ', 'g'), 180),
    '/messages?id=' || rid,
    'msg-' || rid);
  return rid;
end $function$;

-- Ancien envoi WhatsApp : redirigé vers notify_rafael (push + boîte /messages), plus aucun appel CallMeBot.
create or replace function public.whatsapp_rafael_send(msg text)
 returns bigint
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
begin
  return public.notify_rafael(msg);
end $function$;
