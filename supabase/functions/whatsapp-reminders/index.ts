// Rappels de tour du jour, appelée sans contenu par la base (wa_reminders_wake, chaque heure 6h-11h Rio).
// Un appel externe ne peut déclencher que les rappels dus, une seule fois chacun.
// 1. Fenêtre de 24 h ouverte (le client a écrit) → message libre, gratuit.
// 2. Sinon, si allow_paid_templates → modèle « rappel_tour » (payant, quelques centimes).
// 3. Sinon → aucun envoi ; Rafael reçoit la liste des clients à relancer lui-même.
// Sans point de rendez-vous connu, rien ne part : Rafael est prévenu.
import { admin, rioHour, sendTemplate, sendText, settings, TEXTS, windowOpen, type Lang, type V } from "../_shared/whatsapp.ts";

Deno.serve(async () => {
  const s = await settings();
  if (!s.enabled || rioHour() < s.reminder_hour) return new Response(JSON.stringify({ skipped: true }));

  const { data: tours } = await admin.from("wa_tours_today").select("*");
  const manual: string[] = [];
  let sent = 0;

  for (const t of tours ?? []) {
    const { data: done } = await admin.from("wa_booking_notices").select("kind")
      .eq("source", t.source).eq("booking_id", t.booking_id).in("kind", ["reminder", "manual_needed"]);
    if (done?.length) continue;

    const label = `${t.first_name ?? "?"} · ${t.activity ?? "tour"} ${t.start_time ?? ""}`;
    const notice = (kind: string, extra: Record<string, unknown> = {}) =>
      admin.from("wa_booking_notices").insert({ source: t.source, booking_id: t.booking_id, kind, ...extra });

    if (!t.phone || !t.meeting_point) {
      manual.push(`${label} (${!t.phone ? "pas de numéro" : "pas de point de rdv"})`);
      await notice("manual_needed", { status: "missing_data" });
      continue;
    }

    const lang = (t.lang ?? "fr") as Lang;
    const v: V = {
      prenom: t.first_name || "",
      activite: t.activity ?? "",
      heure: t.start_time ?? "",
      guide: t.guide_name ?? s.default_guide_name,
      guide_whatsapp: s.default_guide_phone,
      point_rdv: t.meeting_point,
    };
    const meta = { kind: "reminder", booking_source: t.source, booking_id: t.booking_id };

    let r;
    if (await windowOpen(t.phone)) {
      r = await sendText(t.phone, TEXTS.reminder[lang](v), meta);
    } else if (s.allow_paid_templates) {
      r = await sendTemplate(t.phone, "rappel_tour", lang, [v.prenom, v.activite, v.heure, v.guide, v.guide_whatsapp, v.point_rdv], meta);
    } else {
      manual.push(`${label} (+${t.phone})`);
      await notice("manual_needed", { status: "window_closed" });
      continue;
    }

    if (r.ok) { sent++; await notice("reminder", { wa_message_id: r.id, status: "sent" }); }
    else manual.push(`${label} (échec d'envoi)`);
  }

  if (manual.length) {
    await admin.rpc("notify_rafael", { msg: `📲 Rappels à envoyer toi-même aujourd'hui :\n${manual.join("\n")}` });
  }
  return new Response(JSON.stringify({ sent, manual: manual.length }));
});
