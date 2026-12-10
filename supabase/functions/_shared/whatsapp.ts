// Client minimal de l'API WhatsApp Cloud de Meta (sans intermédiaire payant).
// Secrets attendus (supabase secrets set …) :
//   WHATSAPP_TOKEN            jeton permanent d'un utilisateur système Meta
//   WHATSAPP_PHONE_NUMBER_ID  identifiant du numéro dédié (WhatsApp Manager)
//   WHATSAPP_APP_SECRET       secret de l'app Meta (vérifie la signature du webhook)
//   WHATSAPP_VERIFY_TOKEN     chaîne libre, recopiée dans la config du webhook chez Meta
import { createClient } from "npm:@supabase/supabase-js@2";

export const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

const GRAPH = "https://graph.facebook.com/v21.0";
export type Lang = "fr" | "en" | "es" | "pt" | "it";

// Codes de langue des modèles chez Meta.
export const TEMPLATE_LANG: Record<Lang, string> = { fr: "fr", en: "en", es: "es", pt: "pt_BR", it: "it" };

export const digits = (p: string | null | undefined) => (p ?? "").replace(/\D/g, "");

export function rioHour(d = new Date()) {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "America/Sao_Paulo" }).format(d));
}

export async function settings() {
  const { data } = await admin.from("wa_settings").select("*").eq("id", 1).single();
  return data!;
}

// Fenêtre de service ouverte = le client a écrit il y a moins de 24 h : messages libres gratuits.
export async function windowOpen(phone: string) {
  const { data } = await admin.from("wa_contacts").select("last_inbound_at").eq("phone", phone).maybeSingle();
  if (!data?.last_inbound_at) return false;
  return Date.now() - new Date(data.last_inbound_at).getTime() < 23.5 * 3600_000;
}

async function post(payload: Record<string, unknown>) {
  const res = await fetch(`${GRAPH}/${Deno.env.get("WHATSAPP_PHONE_NUMBER_ID")}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("WHATSAPP_TOKEN")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", ...payload }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false as const, error: JSON.stringify(json?.error ?? json).slice(0, 500) };
  return { ok: true as const, id: json?.messages?.[0]?.id as string | undefined };
}

type Log = { kind: string; booking_source?: string; booking_id?: string };

async function log(phone: string, body: string, r: Awaited<ReturnType<typeof post>>, meta: Log) {
  await admin.from("wa_messages").insert({
    phone, direction: "out", body, kind: meta.kind,
    wa_message_id: r.ok ? r.id : null, status: r.ok ? "sent" : "failed", error: r.ok ? null : r.error,
    booking_source: meta.booking_source ?? null, booking_id: meta.booking_id ?? null,
  });
}

// Message libre : uniquement dans la fenêtre de 24 h (gratuit).
export async function sendText(phone: string, body: string, meta: Log) {
  const r = await post({ to: phone, type: "text", text: { body, preview_url: false } });
  await log(phone, body, r, meta);
  return r;
}

// Modèle approuvé par Meta : seul moyen d'écrire hors fenêtre (payant, tarif « utility »).
export async function sendTemplate(phone: string, name: string, lang: Lang, params: string[], meta: Log) {
  const r = await post({
    to: phone, type: "template",
    template: {
      name, language: { code: TEMPLATE_LANG[lang] },
      components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }],
    },
  });
  await log(phone, `[${name}/${lang}] ${params.join(" | ")}`, r, meta);
  return r;
}

// Textes libres (fenêtre ouverte). Règle de Rafael : court, pas de liste de choses à apporter.
export const TEXTS = {
  reminder: {
    fr: (v: V) => `Bonjour ${v.prenom}, c'est aujourd'hui : ${v.activite} à ${v.heure} avec JEITINHO.\nVotre guide : ${v.guide} (WhatsApp ${v.guide_whatsapp}).\nPoint de rendez-vous : ${v.point_rdv}.\nÀ tout à l'heure !`,
    en: (v: V) => `Hi ${v.prenom}, it's today: ${v.activite} at ${v.heure} with JEITINHO.\nYour guide: ${v.guide} (WhatsApp ${v.guide_whatsapp}).\nMeeting point: ${v.point_rdv}.\nSee you soon!`,
    es: (v: V) => `Hola ${v.prenom}, ¡es hoy!: ${v.activite} a las ${v.heure} con JEITINHO.\nTu guía: ${v.guide} (WhatsApp ${v.guide_whatsapp}).\nPunto de encuentro: ${v.point_rdv}.\n¡Hasta luego!`,
    pt: (v: V) => `Olá ${v.prenom}, é hoje: ${v.activite} às ${v.heure} com a JEITINHO.\nSeu guia: ${v.guide} (WhatsApp ${v.guide_whatsapp}).\nPonto de encontro: ${v.point_rdv}.\nAté já!`,
    it: (v: V) => `Ciao ${v.prenom}, è oggi: ${v.activite} alle ${v.heure} con JEITINHO.\nLa tua guida: ${v.guide} (WhatsApp ${v.guide_whatsapp}).\nPunto d'incontro: ${v.point_rdv}.\nA dopo!`,
  },
  confirmed: {
    fr: "Merci, c'est bien noté ! Vous recevrez ici le rappel le jour du tour.",
    en: "Thanks, all set! You'll get your reminder here on the day of the tour.",
    es: "¡Gracias, anotado! Recibirás aquí el recordatorio el día del tour.",
    pt: "Obrigado, tudo certo! Você vai receber aqui o lembrete no dia do passeio.",
    it: "Grazie, tutto confermato! Riceverai qui il promemoria il giorno del tour.",
  },
  autoreply: {
    fr: "Merci pour votre message ! Je suis sur le terrain en ce moment et je vous réponds dans les 6 heures maximum. — Rafael, JEITINHO",
    en: "Thanks for your message! I'm out in the field right now and will reply within 6 hours at most. — Rafael, JEITINHO",
    es: "¡Gracias por tu mensaje! Ahora mismo estoy en terreno y te respondo en un máximo de 6 horas. — Rafael, JEITINHO",
    pt: "Obrigado pela mensagem! Estou em campo agora e respondo em no máximo 6 horas. — Rafael, JEITINHO",
    it: "Grazie per il messaggio! Sono in giro in questo momento e ti rispondo entro 6 ore al massimo. — Rafael, JEITINHO",
  },
} as const;

export type V = { prenom: string; activite: string; heure: string; guide: string; guide_whatsapp: string; point_rdv: string };
