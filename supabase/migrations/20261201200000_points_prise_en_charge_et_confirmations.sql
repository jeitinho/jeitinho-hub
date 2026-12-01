-- Points de prise en charge par expérience + confirmations clients automatiques
-- (Stripe, espèces, virement). Demandé par Rafael le 01/12/2026. Additif uniquement.

-- 1. Points de prise en charge, saisis dans le Hub (fiche expérience) et lus par
--    jeitinho.fr pour l'email de confirmation.
--    [{ "zone": "Copacabana" | null, "label": "Posto 5", "address": "...",
--       "lat": -22.97, "lng": -43.18, "maps_url": "https://...", "notes": "..." }]
--    zone = quartier de prise en charge choisi par le client sur le site
--    (Copacabana, Ipanema…) ; zone null = point de rendez-vous par défaut.
alter table public.experiences
  add column if not exists meeting_points jsonb not null default '[]'::jsonb;

alter table public.experiences drop constraint if exists experiences_meeting_points_is_array;
alter table public.experiences
  add constraint experiences_meeting_points_is_array check (jsonb_typeof(meeting_points) = 'array');

comment on column public.experiences.meeting_points is
  'Points de prise en charge / rendez-vous (zone, label, address, lat, lng, maps_url, notes) — affichés dans l''email de confirmation client.';

-- 2. File des confirmations à envoyer. Alimentée par des triggers ; vidée par
--    jeitinho.fr (/api/confirmations/flush), qui relit tout en base avec la clé
--    service : l'appel HTTP ne porte aucune donnée, donc aucun secret partagé.
create table if not exists public.confirmation_outbox (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('booking', 'quote')),
  ref text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  attempts integer not null default 0,
  last_error text,
  unique (kind, ref)
);
alter table public.confirmation_outbox enable row level security;

drop policy if exists confirmation_outbox_staff_read on public.confirmation_outbox;
create policy confirmation_outbox_staff_read on public.confirmation_outbox
  for select to authenticated using (public.can_manage(auth.uid()));

comment on table public.confirmation_outbox is
  'Confirmations client à envoyer (une par réservation site / par devis). Vidée par jeitinho.fr/api/confirmations/flush.';

create or replace function public.ping_confirmation_flush()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform net.http_post(
    url := 'https://jeitinho.fr/api/confirmations/flush',
    body := '{}'::jsonb,
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 10000
  );
exception when others then
  -- Ne jamais bloquer l'encaissement : le cron de rattrapage repassera.
  null;
end;
$$;

-- 2a. Réservation du site payée hors Stripe (le webhook Stripe envoie déjà la sienne).
create or replace function public.queue_booking_confirmation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'paid'
     and (old.status is distinct from 'paid')
     and coalesce(new.payment_method, '') <> 'stripe' then
    insert into public.confirmation_outbox (kind, ref) values ('booking', new.reference)
      on conflict (kind, ref) do nothing;
    perform public.ping_confirmation_flush();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_queue_booking_confirmation on public.bookings;
create trigger trg_queue_booking_confirmation
  after update of status on public.bookings
  for each row execute function public.queue_booking_confirmation();

-- 2b. Premier encaissement d'un devis (espèces, virement, carte, Pix…) : le client
--     reçoit sa confirmation. Une seule par devis (unique kind+ref).
create or replace function public.queue_quote_confirmation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.quote_id is not null and coalesce(new.amount, 0) > 0 then
    insert into public.confirmation_outbox (kind, ref) values ('quote', new.quote_id::text)
      on conflict (kind, ref) do nothing;
    perform public.ping_confirmation_flush();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_queue_quote_confirmation on public.payments;
create trigger trg_queue_quote_confirmation
  after insert on public.payments
  for each row execute function public.queue_quote_confirmation();

-- Les devis déjà payés avant aujourd'hui ne doivent pas recevoir de confirmation
-- rétroactive : on les marque comme déjà traités.
insert into public.confirmation_outbox (kind, ref, sent_at, last_error)
select distinct 'quote', p.quote_id::text, now(), 'antérieur au 01/12/2026 — non envoyé'
from public.payments p where p.quote_id is not null
on conflict (kind, ref) do nothing;

-- 3. Rattrapage toutes les 10 min (site indisponible au moment du paiement…).
select cron.unschedule('confirmations-flush') where exists (select 1 from cron.job where jobname = 'confirmations-flush');
select cron.schedule(
  'confirmations-flush',
  '*/10 * * * *',
  $$select public.ping_confirmation_flush() where exists (select 1 from public.confirmation_outbox where sent_at is null and attempts < 5)$$
);
