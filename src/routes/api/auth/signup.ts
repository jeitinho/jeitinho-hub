import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { sessionCookie, signUp } from "@/lib/auth/supabase-auth";
import { getBindings } from "@/lib/cloudflare-db";

const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(10, "Le mot de passe doit contenir au moins 10 caractères."),
  fullName: z.string().trim().min(2).max(120),
});

const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
const PHOTO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/gif": "gif",
};

/**
 * Inscription avec photo : la personne ajoute elle-même sa photo en créant son compte.
 * Le chemin de la photo part dans les métadonnées d'inscription ; le déclencheur
 * handle_new_user le recopie dans profiles.avatar_url (seulement s'il a la forme
 * signup/<uuid>.<ext>). Le fichier n'est envoyé dans R2 qu'une fois le compte créé.
 */
export const Route = createFileRoute("/api/auth/signup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let fields: unknown = null;
        let photo: File | null = null;
        const type = request.headers.get("content-type") ?? "";
        if (type.includes("multipart/form-data")) {
          const form = await request.formData().catch(() => null);
          if (form) {
            fields = { email: form.get("email"), password: form.get("password"), fullName: form.get("fullName") };
            const f = form.get("photo");
            photo = f instanceof File && f.size > 0 ? f : null;
          }
        } else {
          fields = await request.json().catch(() => null);
        }
        const parsed = SignupSchema.safeParse(fields);
        if (!parsed.success) return Response.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Informations invalides." }, { status: 400 });
        if (!photo) return Response.json({ ok: false, error: "Ajoute ta photo pour créer ton compte." }, { status: 400 });
        const ext = PHOTO_EXT[photo.type];
        if (!ext) return Response.json({ ok: false, error: "Format de photo non accepté (JPG, PNG, WebP ou HEIC)." }, { status: 400 });
        if (photo.size > PHOTO_MAX_BYTES) return Response.json({ ok: false, error: "Photo trop lourde (5 Mo maximum)." }, { status: 400 });
        const env = getBindings();
        if (!env.MEDIA) return Response.json({ ok: false, error: "Envoi de photo indisponible pour le moment." }, { status: 503 });
        const avatarPath = `signup/${crypto.randomUUID()}.${ext}`;
        try {
          const result = await signUp(parsed.data.email, parsed.data.password, parsed.data.fullName, avatarPath);
          // Avec confirmation par e-mail, Supabase renvoie l'utilisateur à la racine (sans session).
          const user = result.user ?? (result.id ? result : null);
          if (!user) return Response.json({ ok: false, error: "Création impossible." }, { status: 502 });
          await env.MEDIA.put(avatarPath, photo.stream() as unknown as ArrayBuffer, {
            httpMetadata: { contentType: photo.type, contentDisposition: "inline" },
            customMetadata: { owner_id: String(user.id), bucket: "avatars" },
          });
          // The pending profiles row is created by the on_auth_user_created DB
          // trigger (see migration auto_create_pending_profile_on_signup).
          if (!result.access_token || !result.refresh_token) {
            return Response.json({ ok: true, active: false, message: "Compte créé. Confirme ton e-mail, puis un administrateur validera ton accès." });
          }
          return new Response(JSON.stringify({ ok: true, active: false, message: "Compte créé. Un administrateur doit valider ton accès.", session: { access_token: result.access_token, refresh_token: result.refresh_token } }), {
            status: 200,
            headers: { "content-type": "application/json", "set-cookie": sessionCookie({ access_token: result.access_token, refresh_token: result.refresh_token }) },
          });
        } catch (error) {
          return Response.json({ ok: false, error: error instanceof Error ? error.message : "Création impossible." }, { status: 400 });
        }
      },
    },
  },
});
