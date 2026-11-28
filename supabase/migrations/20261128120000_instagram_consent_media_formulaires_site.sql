-- Deux colonnes sur chaque table que les formulaires client du site
-- écrivent directement (vérifié sur jeitinho/jeitinho@main,
-- src/lib/process-lead.server.ts : LeadFormType = reservations |
-- devis_nordeste | trouver_jeitinho | bookings — billetterie écrit déjà
-- dans bookings via ticket-checkout.functions.ts, pas de table séparée),
-- plus `leads` explicitement sur demande de Rafael (alimentée via
-- capture_public_lead même si aucun formulaire n'écrit dedans directement).
-- Pas touché : `sales` (Manuel + billets foot) — c'est un enregistrement
-- de paiement Stripe sans formulaire, aucun champ nom/contact à côté de
-- l'e-mail, donc aucun instagram/consentement à y rattacher.
-- Aucune policy RLS créée ni modifiée : ces colonnes suivent exactement
-- les policies déjà en place sur chaque table, le rôle anon ne gagne rien
-- de nouveau.
alter table public.reservations add column if not exists instagram text, add column if not exists consent_media boolean not null default false;
alter table public.devis_nordeste add column if not exists instagram text, add column if not exists consent_media boolean not null default false;
alter table public.trouver_jeitinho add column if not exists instagram text, add column if not exists consent_media boolean not null default false;
alter table public.bookings add column if not exists instagram text, add column if not exists consent_media boolean not null default false;
alter table public.leads add column if not exists instagram text, add column if not exists consent_media boolean not null default false;
