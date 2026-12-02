-- Surveillance des agents (sans tokens) + article de blog à relire dans la revue du dimanche.
create or replace function public.check_agents_health()
returns text language plpgsql security definer set search_path = public as $$
declare v text;
begin
  with expected(agent, max_hours) as (values
    ('studio-visuels',30),('studio-contenu',100),('studio-video',100),('getyourguide',16),
    ('leads-devis',16),('suivi-clients',30),('operations-qualite',30),
    ('boite-mail',50),('veille-matchs',100),('produit-achats-traduction',100),
    ('pub-performance',175),('sentinelle',175),('revendeurs-reveillon',80)) -- en pause le 02/12 : chef-de-cabinet, ventes-partenaires, ventes-manuel
  select string_agg(e.agent || ' (' || coalesce(to_char(r.last at time zone 'America/Sao_Paulo','DD/MM HH24"h"'),'jamais') || ')', ', ' order by e.agent)
    into v
  from expected e
  left join (select agent, max(created_at) last from agent_runs group by agent) r using (agent)
  where r.last is null or r.last < now() - make_interval(hours => e.max_hours);
  if v is not null then
    perform public.notify_rafael('⚠️ Agents en retard : ' || v || '. Cause probable : limite d''utilisation Claude. S''ils ne repartent pas demain, ouvre Claude et dis « relance les agents ».');
  end if;
  return coalesce(v,'ok');
end $$;
revoke all on function public.check_agents_health() from public, anon, authenticated;
do $$ begin
  if exists (select 1 from cron.job where jobname='agents-watchdog') then perform cron.unschedule('agents-watchdog'); end if;
  perform cron.schedule('agents-watchdog', '7 11 * * *', 'select public.check_agents_health()');
end $$;

create or replace function public.send_weekly_review()
returns text language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare
  n_val int; by_kind text; n_prog int; n_reels int; reports text; txt text; blog text;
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
  select string_agg(format(E'📝 Blog : « %s » sera publié seul le %s à 9h. Relis-le : %s\nPour le bloquer : écris NE PAS PUBLIER dans ses notes (hub → Contenus).',
           title, to_char(planned_at at time zone 'America/Sao_Paulo', 'DD/MM'),
           coalesce(substring(notes from 'https://docs\.google\.com/[^ \n]+'), 'lien dans le hub')), E'\n' order by planned_at)
    into blog
    from editorial_items
   where channel = 'blog' and status not in ('publie', 'abandonne')
     and coalesce(notes, '') like 'ARTICLE RÉDIGÉ%' and coalesce(notes, '') not ilike '%NE PAS PUBLIER%'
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
    case when n_reels > 0 then format(E'\n🎥 Reels pas encore montés par le Studio vidéo : %s.', n_reels) else '' end);
  if blog is not null then
    txt := txt || E'\n\n' || blog;
  end if;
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
