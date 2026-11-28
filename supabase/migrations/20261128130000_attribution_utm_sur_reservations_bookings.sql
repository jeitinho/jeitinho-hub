-- Attribution marketing (UTM + ref) sur les réservations/demandes
-- complétées par le client, pour que le site les écrive à la validation
-- d'une réservation/booking à partir des paramètres captés au premier
-- atterrissage. `leads` a déjà utm_source/utm_medium/utm_campaign/
-- utm_content/utm_term (attribution du haut de l'entonnoir) : pas touché
-- ici, la demande de Rafael porte sur les réservations/bookings aboutis,
-- pas sur les leads. `ref` (code de parrainage/affiliation libre) est
-- nouveau partout, y compris sur les 4 tables ci-dessous.
alter table public.reservations
  add column if not exists utm_source text, add column if not exists utm_medium text,
  add column if not exists utm_campaign text, add column if not exists utm_term text,
  add column if not exists utm_content text, add column if not exists ref text;
alter table public.devis_nordeste
  add column if not exists utm_source text, add column if not exists utm_medium text,
  add column if not exists utm_campaign text, add column if not exists utm_term text,
  add column if not exists utm_content text, add column if not exists ref text;
alter table public.trouver_jeitinho
  add column if not exists utm_source text, add column if not exists utm_medium text,
  add column if not exists utm_campaign text, add column if not exists utm_term text,
  add column if not exists utm_content text, add column if not exists ref text;
alter table public.bookings
  add column if not exists utm_source text, add column if not exists utm_medium text,
  add column if not exists utm_campaign text, add column if not exists utm_term text,
  add column if not exists utm_content text, add column if not exists ref text;
