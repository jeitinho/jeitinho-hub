-- Appliquée le 15/12/2026 via Supabase MCP (audit) : copie dans le dépôt pour l'historique.
create or replace function public.check_agents_health()
 returns text language plpgsql security definer set search_path to 'public' as $function$
declare v text;
begin
  with expected(agent, max_hours) as (values
    ('chef-de-cabinet',30),('creation-jeitinho',30),('strategie-jeitinho',100),('blog',80),
    ('getyourguide',16),('leads-devis',16),('clients-terrain',30),('boite-mail',50),
    ('veille-matchs',100),('controle-qualite',30),('afrolove-taches',30),('afrolove-suivi',30),
    ('sponso-jeitinho',175),('produit-achats',175),('veille-traduction',175),('veille-rio',175),
    ('ventes-partenaires',100),('ventes-manuel',175))
  select string_agg(e.agent || ' (' || coalesce(to_char(r.last at time zone 'America/Sao_Paulo','DD/MM HH24"h"'),'jamais') || ')', ', ' order by e.agent)
    into v
  from expected e
  left join (select agent, max(created_at) last from agent_runs group by agent) r using (agent)
  where (r.last is null and now() > timestamptz '2026-12-23 00:00-03') or r.last < now() - make_interval(hours => e.max_hours);
  if v is not null then
    perform public.notify_rafael('⚠️ Agents en retard : ' || v || '. Cause probable : limite d''utilisation Claude.');
  end if;
  return coalesce(v,'ok');
end $function$;

-- Reels planifiés par les agents : abandonnés (décision du 15/12 : les reels, c'est Rafael)
update editorial_items set status='abandonne',
  notes = 'ABANDONNÉ 15/12 (audit) : plus de reel automatique, les reels sont faits par Rafael. ' || coalesce(notes,'')
where channel='ig_conciergerie' and kind='reel' and planned_at >= now() and status in ('planifie','idee');

-- Doublon achat direct JTH-S2HTRQ
update leads set status='converted',
  message = coalesce(message,'') || case when coalesce(message,'')='' then '' else E'\n' end || 'Achat direct JTH-S2HTRQ (réservation payée du 26/12) : doublon créé par le site, fermé le 15/12.'
where id='2721f1b3-fc7e-42a8-8c6d-ae1db21f2db3';
update crm_tasks set status='annule', updated_at=now()
where kind='nouveau_lead' and status='a_valider' and title='Nouveau lead — Maeva Cruz';
