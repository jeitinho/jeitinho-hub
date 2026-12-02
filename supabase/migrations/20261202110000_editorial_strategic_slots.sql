-- Heures stratégiques France + Brésil (Rafael, 02/12/2026). Audience Instagram la plus active 14h-18h heure de Rio = 18h-22h à Paris.
-- Rio : carrousel @jeitinho.fr 14h (samedi 15h) · post/carrousel conciergerie 15h · reel 16h · story 17h.
create or replace function public.editorial_strategic_slot()
returns trigger language plpgsql set search_path = public as $$
declare d date; h time;
begin
  if new.channel not like 'ig_%' or new.planned_at is null then return new; end if;
  d := (new.planned_at at time zone 'America/Sao_Paulo')::date;
  h := case
         when new.kind = 'story' then time '17:00'
         when new.kind = 'reel' then time '16:00'
         when new.channel = 'ig_media' then case when extract(isodow from d) = 6 then time '15:00' else time '14:00' end
         else time '15:00'
       end;
  new.planned_at := (d + h) at time zone 'America/Sao_Paulo';
  return new;
end $$;
drop trigger if exists editorial_strategic_slot on public.editorial_items;
create trigger editorial_strategic_slot before insert on public.editorial_items
  for each row execute function public.editorial_strategic_slot();
