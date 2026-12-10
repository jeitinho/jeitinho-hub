-- Soirée du 31 : seul le serveur du site (clé secrète, rôle service_role)
-- peut réserver ou libérer des places.
--
-- Avant : reserve_reveillon_seats et release_reveillon_seats étaient
-- exécutables par anon et authenticated. N'importe qui, avec la clé publique
-- du site, pouvait bloquer les 30 places sans payer, ou remettre à zéro le
-- compteur des places vendues.
--
-- Le site appelle déjà ces deux fonctions côté serveur avec la clé secrète
-- (src/lib/reveillon-night.functions.ts, src/routes/api.stripe-webhook.ts) :
-- l'achat normal n'est pas touché. reveillon_seats_status reste public
-- (lecture seule du nombre de places restantes).
revoke execute on function public.reserve_reveillon_seats(int) from anon, authenticated, public;
revoke execute on function public.release_reveillon_seats(int) from anon, authenticated, public;
grant execute on function public.reserve_reveillon_seats(int) to service_role;
grant execute on function public.release_reveillon_seats(int) to service_role;
