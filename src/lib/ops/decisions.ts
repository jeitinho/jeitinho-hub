/**
 * Tâches « à décider » : Rafael valide ou refuse, rien ne part chez un client.
 * Contrat avec les agents : Validé = status 'envoye', Pas validé = status 'annule',
 * Modifier = message_draft (le texte relu par l'agent au passage suivant).
 */
export const DECISION_KINDS = new Set(["valider_contenu", "valider_plan", "valider_depense"]);

export function isDecision(kind: string) {
  return DECISION_KINDS.has(kind);
}

/** Ce que déclenche chaque choix, en une ligne, quand c'est connu. */
export const DECISION_HELP: Record<string, string> = {
  valider_contenu:
    "Validé : l'agent Création le programme au passage suivant, avec ton texte s'il a été modifié. Pas validé : il n'est pas publié.",
  valider_depense: "Validé : c'est ton accord. Rien n'est payé ni lancé automatiquement.",
};

export type TextPart = { text: string; url?: string };

/** Coupe un texte en morceaux et liens cliquables (ponctuation finale laissée hors du lien). */
export function splitLinks(text: string): TextPart[] {
  const parts: TextPart[] = [];
  const re = /https?:\/\/[^\s<>"]+/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    let url = m[0];
    const trail = url.match(/[).,;:!?»]+$/)?.[0] ?? "";
    if (trail) url = url.slice(0, -trail.length);
    const start = m.index ?? 0;
    if (start > last) parts.push({ text: text.slice(last, start) });
    parts.push({ text: url, url });
    last = start + url.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

/** Nom court d'un lien : « Metricool », « Google Doc », « Drive »… */
export function linkLabel(url: string): string {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h.includes("metricool")) return "Voir dans Metricool";
    if (h === "docs.google.com") return "Ouvrir le Google Doc";
    if (h === "drive.google.com") return "Voir les visuels (Drive)";
    if (h.includes("instagram.com")) return "Voir sur Instagram";
    if (h.includes("jeitinho.fr")) return h + u.pathname.replace(/\/$/, "");
    return h;
  } catch {
    return url;
  }
}
