import type { ProfileKind } from "@/hooks/use-auth";
import { t } from "@/lib/i18n";

/*
 * Un seul nom par écran. Cette table est la référence pour le menu (app-sidebar),
 * la barre d'onglets du téléphone (mobile-nav) et le titre en haut de page (route.tsx).
 * Clé = premier segment de l'URL (= module d'accès).
 */
export const NAV_LABELS: Record<string, string> = {
  dashboard: "Aujourd'hui",
  "a-valider": "À valider",
  messages: "Messages des agents",
  calendrier: "Calendrier",
  crm: "Demandes clients",
  "boite-reception": "Boîte de réception",
  clients: "Clients",
  devis: "Devis & factures",
  voyages: "Voyages",
  distribution: "GetYourGuide",
  experiences: "Expériences",
  services: "Services",
  billetterie: "Billets (catalogue)",
  contenus: "Planning éditorial",
  blog: "Blog",
  whatsapp: "Groupe WhatsApp",
  manuel: "Manuel",
  mediatheque: "Médiathèque",
  demandes: "Demandes équipe",
  evenements: "Soirées",
  audience: "Audience",
  partenaires: "Partenaires",
  finances: "Finances",
  associes: "Associés",
  manifest: "Sorties du jour",
  dispatch: "Dispatch terrain",
  tarifs: "Tarifs & coûts",
  agents: "Agents",
  analytics: "Analytics",
  parametres: "Paramètres",
};

/**
 * Nom affiché selon le profil : seuls l'accueil et le planning changent de nom
 * pour les profils non gestionnaires (média : « Mon plan », terrain : « Mes sorties »).
 */
export function navLabel(
  module: string,
  opts: { canManage?: boolean; kind?: ProfileKind } = {},
): string {
  return t(navLabelFr(module, opts));
}

function navLabelFr(
  module: string,
  opts: { canManage?: boolean; kind?: ProfileKind } = {},
): string {
  if (opts.canManage === false && opts.kind !== "pilotage") {
    if (module === "dashboard") {
      if (opts.kind === "media") return "Mon plan";
      if (opts.kind === "terrain") return "Mes sorties";
      if (opts.kind === "cm") return "Mon espace";
      return "Accueil";
    }
    if (module === "contenus") return opts.kind === "cm" ? "Mes postages" : "Mon planning";
    if (module === "demandes") return "Mes demandes";
  }
  return NAV_LABELS[module] ?? module;
}

/** Titre du bandeau haut à partir de l'URL. */
export function pathnameToTitle(
  pathname: string,
  opts: { canManage?: boolean; kind?: ProfileKind } = {},
): string {
  const seg = pathname.split("/").filter(Boolean)[0] ?? "dashboard";
  return navLabel(seg, opts);
}
