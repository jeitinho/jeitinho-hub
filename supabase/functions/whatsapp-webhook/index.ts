// Webhook WhatsApp Cloud API (Meta).
// GET  : vérification de l'abonnement (hub.verify_token).
// POST : messages reçus et statuts. Signature X-Hub-Signature-256 vérifiée avec le secret de l'app.
// Effets : enregistre le message, ouvre la fenêtre de 24 h du contact, répond « c'est noté »
// au lien « Je confirme mon tour », et envoie la réponse automatique hors horaires (une fois / 12 h).
// Tous ces envois sont des messages libres dans une fenêtre ouverte par le client : gratuits.
import { admin, digits, rioHour, sendText, settings, TEXTS, type Lang } from "../_shared/whatsapp.ts";

const enc = new TextEncoder();

async function validSignature(raw: string, header: string | null) {
  const secret = Deno.env.get("WHATSAPP_APP_SECRET");
  if (!secret || !header?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(raw)));
  const hex = Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
  const given = header.slice(7);
  if (given.length !== hex.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

const CONFIRM = /(je confirme|i confirm|confirmo|confermo)/i;

function detectLang(text: string): Lang | null {
  if (/^i confirm/i.test(text)) return "en";
  if (/^confirmo mi/i.test(text)) return "es";
  if (/^confirmo meu/i.test(text)) return "pt";
  if (/^confermo/i.test(text)) return "it";
  if (/^je confirme/i.test(text)) return "fr";
  return null;
}

// Langue connue d'une réservation liée à ce numéro (OTA puis site), sinon français.
async function bookingLang(phone: string): Promise<Lang> {
  const { data: o } = await admin.rpc("wa_lang_for_phone", { p_phone: phone });
  return (o as Lang) ?? "fr";
}

function quiet(h: number, start: number, end: number) {
  return start > end ? h >= start || h < end : h >= start && h < end;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === "GET") {
    const ok = url.searchParams.get("hub.mode") === "subscribe" &&
      url.searchParams.get("hub.verify_token") === Deno.env.get("WHATSAPP_VERIFY_TOKEN");
    return new Response(ok ? url.searchParams.get("hub.challenge") ?? "" : "forbidden", { status: ok ? 200 : 403 });
  }
  if (req.method !== "POST") return new Response("method", { status: 405 });

  const raw = await req.text();
  if (!(await validSignature(raw, req.headers.get("x-hub-signature-256")))) return new Response("bad signature", { status: 401 });

  const payload = JSON.parse(raw);
  const s = await settings();

  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value ?? {};

      for (const st of v.statuses ?? []) {
        await admin.from("wa_messages").update({ status: st.status, error: st.errors ? JSON.stringify(st.errors).slice(0, 500) : null })
          .eq("wa_message_id", st.id);
      }

      for (const m of v.messages ?? []) {
        const phone = digits(m.from);
        const name = v.contacts?.find((c: { wa_id: string }) => c.wa_id === m.from)?.profile?.name ?? null;
        const text: string = m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title ?? `[${m.type}]`;

        const { data: prev } = await admin.from("wa_contacts").select("lang,last_autoreply_at").eq("phone", phone).maybeSingle();
        const lang: Lang = detectLang(text) ?? (prev?.lang as Lang) ?? (await bookingLang(phone));
        await admin.from("wa_contacts").upsert({ phone, name, lang, last_inbound_at: new Date().toISOString() }, { onConflict: "phone" });
        await admin.from("wa_messages").insert({ phone, direction: "in", kind: m.type ?? "text", body: text.slice(0, 4000), wa_message_id: m.id });

        if (!s.enabled) continue;

        if (CONFIRM.test(text)) {
          await sendText(phone, TEXTS.confirmed[lang], { kind: "text" });
          continue;
        }

        const recent = prev?.last_autoreply_at && Date.now() - new Date(prev.last_autoreply_at).getTime() < 12 * 3600_000;
        if (quiet(rioHour(), s.quiet_start_hour, s.quiet_end_hour) && !recent) {
          const r = await sendText(phone, TEXTS.autoreply[lang], { kind: "autoreply" });
          if (r.ok) await admin.from("wa_contacts").update({ last_autoreply_at: new Date().toISOString() }).eq("phone", phone);
        }
      }
    }
  }
  return new Response("ok");
});
