-- Notifications de Rafael (02/12/2026) : moins de messages, une grande revue par semaine.
-- 1. Les rapports périodiques des agents ne partent plus sur WhatsApp un par un :
--    ils sont rangés dans rafael_inbox et regroupés dans la revue du dimanche 21h30.
--    Les urgences (réservation, demande client, panne) partent tout de suite, sur
--    WhatsApp ET en notification du hub.
-- 2. Les notifications du hub ne vont plus aux membres désactivés (Luan, Patricia).
-- 3. Les rappels « À poster » sautent les contenus produits par les agents :
--    ceux-là sont programmés dans Metricool et partent tout seuls.

create table if not exists public.rafael_inbox (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  msg text not null,
  level text not null check (level in ('urgent', 'jour', 'semaine')),
  delivered_at timestamptz
);
alter table public.rafael_inbox enable row level security;
drop policy if exists rafael_inbox_read on public.rafael_inbox;
create policy rafael_inbox_read on public.rafael_inbox
  for select to authenticated using (public.can_manage(auth.uid()));
create index if not exists rafael_inbox_pending_idx on public.rafael_inbox (level, delivered_at);

-- Envoi WhatsApp brut (l'ancien corps de notify_rafael).
create or replace function public.whatsapp_rafael_send(msg text)
returns bigint language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare k text; p text; rid bigint;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name = 'callmebot_apikey';
  select decrypted_secret into p from vault.decrypted_secrets where name = 'callmebot_phone';
  if k is null or p is null or coalesce(msg, '') = '' then return null; end if;
  select net.http_get(
    url := 'https://api.callmebot.com/whatsapp.php?phone=' || p || '&text=' || public.urlencode(left(msg, 3500)) || '&apikey=' || k,
    timeout_milliseconds := 20000
  ) into rid;
  return rid;
end $$;
revoke all on function public.whatsapp_rafael_send(text) from public, anon, authenticated;

-- Destinataires des notifications du hub : seulement les comptes actifs.
create or replace function public.push_operators()
returns uuid[] language sql stable security definer set search_path to 'public' as $$
  select coalesce(array_agg(distinct ur.user_id), '{}')
    from user_roles ur join profiles p on p.id = ur.user_id
   where ur.role::text in ('admin', 'associe') and coalesce(p.is_active, true);
$$;

create or replace function public.notify_push(p_users uuid[], p_title text, p_body text, p_url text, p_tag text default null)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  insert into push_outbox (user_id, title, body, url, tag)
  select distinct u, p_title, p_body, p_url, p_tag from unnest(p_users) u
   where u is not null
     and exists (select 1 from push_subscriptions s where s.user_id = u)
     and exists (select 1 from profiles pr where pr.id = u and coalesce(pr.is_active, true));
  if found then perform public.push_wake(); end if;
end $$;

-- Tri des messages pour Rafael.
--  urgent  : commence par URGENT, 🚨 ou ⚠️ → WhatsApp + notification du hub
--  semaine : rapports périodiques des agents (préfixes imposés dans leurs consignes)
--            → rangés pour la revue du dimanche, pas de WhatsApp
--  jour    : tout le reste (plan du matin, posts du groupe, plannings, questions) → WhatsApp comme avant
create or replace function public.notify_rafael(msg text)
returns bigint language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare lvl text; rid bigint;
begin
  if coalesce(msg, '') = '' then return null; end if;
  lvl := case
    when msg ~ '^\s*(URGENT|🚨|⚠️)' then 'urgent'
    when msg ~ '^\s*(📈|💰|🧩|🤝|📘|🧾|📥|🛡️|🎬|🎨|🍾|🌍|✅ Instagram|📸 Aujourd|🗓️ Plan de postage)' then 'semaine'
    else 'jour'
  end;
  insert into rafael_inbox (msg, level, delivered_at)
  values (msg, lvl, case when lvl = 'semaine' then null else now() end);
  if lvl = 'semaine' then return 0; end if;
  rid := public.whatsapp_rafael_send(msg);
  if lvl = 'urgent' then
    perform public.notify_push(public.push_operators(), 'JEITINHO · urgent',
      left(regexp_replace(msg, '\s+', ' ', 'g'), 180), '/a-valider', 'urgent-' || extract(epoch from now())::bigint);
  end if;
  return rid;
end $$;

-- Revue de la semaine : dimanche 21h30 (Rio) = lundi 00h30 UTC, un WhatsApp + une notification du hub.
create or replace function public.send_weekly_review()
returns text language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare
  n_val int; by_kind text; n_prog int; n_reels int; reports text; txt text;
begin
  select count(*) into n_val from crm_tasks where status = 'a_valider';
  select string_agg(format('%s %s', c, k), ' · ' order by c desc) into by_kind
    from (select coalesce(kind, 'autre') k, count(*) c from crm_tasks where status = 'a_valider' group by 1) s;
  select count(*) filter (where coalesce(notes, '') like 'PRODUIT PAR AGENT%'),
         count(*) filter (where kind = 'reel' and coalesce(notes, '') not like 'PRODUIT PAR AGENT%')
    into n_prog, n_reels
    from editorial_items
   where channel like 'ig_%' and status not in ('publie', 'abandonne')
     and planned_at between now() and now() + interval '8 days';
  select string_agg('• ' || left(split_part(msg, E'\n', 1), 160), E'\n' order by created_at)
    into reports
    from (select msg, created_at from rafael_inbox
           where level = 'semaine' and delivered_at is null
           order by created_at desc limit 12) r;

  txt := format(E'🗂️ Revue de la semaine — %s\n\n✅ À valider dans le hub : %s%s\n→ manager.jeitinho.fr/a-valider\n\n📅 Semaine prochaine : %s contenus programmés dans Metricool (ils partent seuls). Supprime dans Metricool ce que tu ne veux pas avant lundi.%s',
    to_char((now() at time zone 'America/Sao_Paulo')::date, 'DD/MM'),
    n_val, coalesce(' (' || by_kind || ')', ''),
    n_prog,
    case when n_reels > 0 then format(E'\n🎥 Reels à tourner toi-même : %s (scripts dans Contenus).', n_reels) else '' end);
  if reports is not null then
    txt := txt || E'\n\n📊 Rapports des agents :\n' || reports;
  end if;

  perform public.whatsapp_rafael_send(left(txt, 3500));
  perform public.notify_push(public.push_operators(), '🗂️ Revue de la semaine',
    format('%s à valider · %s contenus programmés', n_val, n_prog), '/a-valider', 'weekly-review');
  update rafael_inbox set delivered_at = now() where level = 'semaine' and delivered_at is null;
  insert into rafael_inbox (msg, level, delivered_at) values (txt, 'jour', now());
  return txt;
end $$;
revoke all on function public.send_weekly_review() from public, anon, authenticated;

select cron.unschedule('revue-hebdo') where exists (select 1 from cron.job where jobname = 'revue-hebdo');
select cron.schedule('revue-hebdo', '30 0 * * 1', 'select public.send_weekly_review()');

-- Rappels « À poster » : pas pour les contenus produits par les agents (programmés dans Metricool).
create or replace function public.push_editorial_reminders()
returns integer language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare r record; n int := 0; msg text; acc text; fmt text; cm record; sent boolean;
begin
  for r in
    select * from editorial_items
     where reminded_at is null
       and channel like 'ig_%'
       and status in ('idee','en_production','planifie')
       and planned_at between now() and now() + interval '30 minutes'
     order by planned_at
     for update skip locked
  loop
    if coalesce(r.notes, '') like 'PRODUIT PAR AGENT%' then
      update editorial_items set reminded_at = now() where id = r.id;
      continue;
    end if;
    acc := case r.channel when 'ig_afrolove' then '@afrolove.brasil' when 'ig_conciergerie' then '@jeitinho.conciergerie'
                          when 'ig_media' then '@jeitinho.fr + TikTok' else r.channel end;
    fmt := case r.kind when 'story' then 'Story' when 'post' then 'Post' when 'carrousel' then 'Carrousel' when 'reel' then 'Reel' else coalesce(r.kind,'') end;
    msg := '⏰ À poster à ' || to_char(r.planned_at at time zone 'America/Sao_Paulo', 'HH24"h"MI') ||
           ' · ' || acc || E'\n' || fmt || ' — ' || r.title ||
           case when r.status = 'en_production' then E'\n⚠️ Le visuel n''est pas marqué prêt.' else '' end ||
           coalesce(E'\n\n' || left(r.notes, 900), '') ||
           E'\n\n✅ Une fois posté, touche ce lien : https://sxzdabtarlgozixcbzus.supabase.co/functions/v1/post-done?t=' || r.done_token;
    sent := false;
    if r.owner = 'Lili' then
      sent := public.notify_whatsapp('lili', msg) is not null;
    else
      for cm in select * from public.cm_people_for_channel(r.channel) loop
        if public.notify_whatsapp(cm.person, msg) is not null then sent := true; end if;
      end loop;
    end if;
    if not sent then perform public.notify_rafael(msg); end if;
    update editorial_items set reminded_at = now() where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $$;
