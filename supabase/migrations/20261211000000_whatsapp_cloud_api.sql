-- WhatsApp Cloud API (Meta en direct) : rappels de tour et réponses automatiques.
-- Rien ne part tant que wa_settings.enabled = false (valeur par défaut).
-- Principe « gratuit d'abord » : un message libre n'est envoyé que si le client a écrit
-- dans les 24 h (fenêtre ouverte, gratuit chez Meta). Hors fenêtre, un modèle payant
-- n'est envoyé que si allow_paid_templates = true ; sinon Rafael reçoit la liste des
-- clients à relancer lui-même depuis son WhatsApp.

create table if not exists public.wa_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  allow_paid_templates boolean not null default false,
  business_phone text,                       -- numéro dédié, chiffres seuls (ex. 5521999999999)
  default_guide_name text not null default 'Rafael',
  default_guide_phone text not null default '+55 79 99198-0280',
  quiet_start_hour int not null default 20,  -- réponse auto entre 20h et 8h (heure de Rio)
  quiet_end_hour int not null default 8,
  reminder_hour int not null default 7,      -- rappels envoyés à partir de 7h (heure de Rio)
  updated_at timestamptz not null default now()
);
insert into public.wa_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.wa_contacts (
  phone text primary key,                    -- chiffres seuls, indicatif compris
  name text,
  lang text,                                 -- fr | en | es | pt | it
  last_inbound_at timestamptz,
  last_autoreply_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.wa_messages (
  id bigserial primary key,
  phone text not null,
  direction text not null check (direction in ('in', 'out')),
  kind text not null,                        -- text | template | autoreply | reminder | status
  body text,
  wa_message_id text,
  status text,
  error text,
  booking_source text,
  booking_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists wa_messages_phone_idx on public.wa_messages (phone, created_at desc);

create table if not exists public.wa_booking_notices (
  source text not null,                      -- ota | site
  booking_id uuid not null,
  kind text not null,                        -- reminder | manual_needed
  sent_at timestamptz not null default now(),
  wa_message_id text,
  status text,
  primary key (source, booking_id, kind)
);

alter table public.wa_settings enable row level security;
alter table public.wa_contacts enable row level security;
alter table public.wa_messages enable row level security;
alter table public.wa_booking_notices enable row level security;

-- Lecture pour l'équipe qui gère le hub ; écriture réservée aux fonctions serveur.
create policy wa_settings_read on public.wa_settings for select to authenticated using (public.can_manage(auth.uid()));
create policy wa_settings_admin_update on public.wa_settings for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
create policy wa_contacts_read on public.wa_contacts for select to authenticated using (public.can_manage(auth.uid()));
create policy wa_messages_read on public.wa_messages for select to authenticated using (public.can_manage(auth.uid()));
create policy wa_notices_read on public.wa_booking_notices for select to authenticated using (public.can_manage(auth.uid()));

-- Chiffres seuls d'un numéro de téléphone.
create or replace function public.wa_digits(p text) returns text
language sql immutable as $$ select nullif(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '') $$;

-- Code langue à partir des valeurs du hub (« Français », « fr », …).
-- Langue inconnue : fr ; autre langue (allemand, néerlandais, japonais…) : en.
create or replace function public.wa_lang(p text) returns text
language sql immutable as $$
  select case
    when p ilike 'fr%' or p ilike 'fran%' then 'fr'
    when p ilike 'en%' or p ilike 'angl%' then 'en'
    when p ilike 'es%' or p ilike 'espa%' then 'es'
    when p ilike 'pt%' or p ilike 'portu%' then 'pt'
    when p ilike 'it%' then 'it'
    when coalesce(trim(p), '') = '' then 'fr'
    else 'en'
  end
$$;

-- Langue de la réservation la plus récente liée à un numéro (pour répondre dans la bonne langue).
create or replace function public.wa_lang_for_phone(p_phone text) returns text
language sql stable security definer set search_path = public as $$
  select lang from (
    select public.wa_lang(coalesce(lead_language, activity_language)) lang, created_at
      from public.ota_bookings where public.wa_digits(lead_phone) = public.wa_digits(p_phone)
    union all
    select public.wa_lang(items -> 0 ->> 'language'), created_at
      from public.bookings where public.wa_digits(telephone) = public.wa_digits(p_phone)
  ) x order by created_at desc limit 1
$$;
revoke execute on function public.wa_lang_for_phone(text) from public, anon, authenticated;

-- Lien « Je confirme mon tour » à mettre dans les confirmations (mail du site, message GYG).
-- Quand le client l'envoie, la fenêtre de 24 h s'ouvre et la réponse avec le rappel est gratuite.
create or replace function public.wa_confirm_link(p_reference text, p_lang text default 'fr') returns text
language sql stable security definer set search_path = public as $$
  select case when s.business_phone is null then null else
    'https://wa.me/' || public.wa_digits(s.business_phone) || '?text=' || public.urlencode(
      case public.wa_lang(p_lang)
        when 'en' then 'I confirm my tour ' when 'es' then 'Confirmo mi tour '
        when 'pt' then 'Confirmo meu passeio ' when 'it' then 'Confermo il mio tour '
        else 'Je confirme mon tour ' end || coalesce(p_reference, ''))
  end
  from public.wa_settings s where s.id = 1
$$;

-- Tours du jour (heure de Rio) : GetYourGuide/OTA confirmés + réservations du site payées.
create or replace view public.wa_tours_today with (security_invoker = true) as
select
  'ota'::text as source,
  o.id as booking_id,
  coalesce(o.booking_ref, o.supplier_ref) as reference,
  split_part(trim(o.lead_name), ' ', 1) as first_name,
  public.wa_digits(o.lead_phone) as phone,
  public.wa_lang(coalesce(o.lead_language, o.activity_language)) as lang,
  o.activity_title as activity,
  to_char(o.start_at at time zone 'America/Sao_Paulo', 'HH24"h"MI') as start_time,
  coalesce(nullif(pr.short_name, ''), pr.full_name) as guide_name,
  nullif(coalesce(l.meeting_point, e.meeting_points -> 0 ->> 'address'), '') as meeting_point
from public.ota_bookings o
left join public.profiles pr on pr.id = o.guide_id
left join public.ota_listings l on l.id = o.listing_id
left join public.experiences e on e.id = l.experience_id
where o.status = 'confirmee'
  and (o.start_at at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date
union all
select
  'site'::text,
  b.id,
  b.reference,
  split_part(trim(b.prenom), ' ', 1),
  public.wa_digits(b.telephone),
  public.wa_lang(it ->> 'language'),
  coalesce(e.title, it ->> 'title'),
  replace(it ->> 'time', ':', 'h'),
  null::text,
  nullif(coalesce(it ->> 'pickupOther', it ->> 'pickup', e.meeting_points -> 0 ->> 'address'), '')
from public.bookings b
cross join lateral jsonb_array_elements(case when jsonb_typeof(b.items) = 'array' then b.items else '[]'::jsonb end) it
left join public.experiences e on e.slug = it ->> 'slug'
where b.status = 'paid'
  and (it ->> 'date')::date = (now() at time zone 'America/Sao_Paulo')::date;

-- Réveil des rappels chaque heure de 6h à 11h (Rio) ; la fonction ne fait rien avant reminder_hour
-- ni si enabled = false, et n'envoie jamais deux fois le même rappel.
create or replace function public.wa_reminders_wake() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.wa_settings where id = 1 and enabled) then return; end if;
  perform net.http_post(
    url := 'https://sxzdabtarlgozixcbzus.supabase.co/functions/v1/whatsapp-reminders',
    body := '{}'::jsonb,
    headers := '{"Content-Type":"application/json"}'::jsonb);
exception when others then null;
end $$;

select cron.schedule('whatsapp-reminders', '5 9-14 * * *', 'select public.wa_reminders_wake()');
