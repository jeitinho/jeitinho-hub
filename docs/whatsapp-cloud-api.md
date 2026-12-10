# WhatsApp Cloud API (Meta en direct)

Rappels de tour, réponse « c'est noté » au lien « Je confirme mon tour » et réponse automatique hors horaires,
sans intermédiaire payant. Rien ne part tant que `wa_settings.enabled = false`.

## Ce qui est gratuit et ce qui ne l'est pas

- Message libre envoyé dans les 24 h qui suivent un message du client : gratuit.
- Hors de cette fenêtre, seul un modèle approuvé peut partir : payant (tarif « utility » du pays du client).
  Désactivé par défaut (`allow_paid_templates = false`) : à la place, Rafael reçoit la liste des clients à relancer lui-même.
- Pour ouvrir la fenêtre gratuitement : mettre le lien `wa_confirm_link(référence, langue)` dans les confirmations
  (mail du site, message GetYourGuide). Le client l'envoie, reçoit « c'est noté », et le rappel du jour est gratuit
  s'il a écrit dans les 24 h.

## Fichiers

- `supabase/migrations/20261211000000_whatsapp_cloud_api.sql` : tables `wa_*`, vue `wa_tours_today`, `wa_confirm_link`, cron `whatsapp-reminders` (6h-11h Rio, chaque heure).
- `supabase/functions/whatsapp-webhook` : webhook Meta (signature vérifiée), réponses gratuites.
- `supabase/functions/whatsapp-reminders` : rappels du jour (libre si fenêtre ouverte, sinon modèle si autorisé, sinon liste pour Rafael).
- `supabase/functions/_shared/whatsapp.ts` : client Graph API et textes en fr, en, es, pt, it.

## Mise en route (après les étapes de Rafael chez Meta)

1. `supabase secrets set WHATSAPP_TOKEN=… WHATSAPP_PHONE_NUMBER_ID=… WHATSAPP_APP_SECRET=… WHATSAPP_VERIFY_TOKEN=…`
2. Appliquer la migration, puis `supabase functions deploy whatsapp-webhook whatsapp-reminders`.
3. Chez Meta : URL du webhook `https://sxzdabtarlgozixcbzus.supabase.co/functions/v1/whatsapp-webhook`, jeton = WHATSAPP_VERIFY_TOKEN, abonnement au champ `messages`.
4. `update wa_settings set business_phone = '<numéro dédié>'`, test sur un numéro, puis `enabled = true`.

## Modèle payant optionnel `rappel_tour` (catégorie Utility)

Paramètres dans l'ordre : prénom, activité, heure, guide, WhatsApp du guide, point de rendez-vous.
Langues : fr, en, es, pt_BR, it (textes identiques à `TEXTS.reminder` avec {{1}}…{{6}}).
