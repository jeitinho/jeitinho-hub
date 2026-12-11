-- Inscription avec photo : la photo envoyée à l'inscription (chemin dans les
-- métadonnées, forme signup/<uuid>.<ext>, fichier dans R2) devient l'avatar du
-- profil en attente. Tout autre chemin est ignoré.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_avatar text := new.raw_user_meta_data ->> 'avatar_url';
begin
  if v_avatar is not null
     and v_avatar !~ '^signup/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|heic|heif|gif)$' then
    v_avatar := null;
  end if;
  insert into public.profiles (id, email, full_name, avatar_url, status, is_active)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    v_avatar,
    'pending_validation',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$function$;
