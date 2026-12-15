import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type AppRole =
  | "admin"
  | "manager"
  | "redacteur_chef"
  | "redacteur"
  | "auteur"
  | "guide"
  | "prestataire"
  | "community_manager"
  | "associe";

export type AccountStatus = "pending_validation" | "active" | "rejected" | "suspended";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string | null;
  /** Prénom d'usage (profiles.short_name), ex. « Lili ». Sert au bonjour et aux contenus attribués. */
  shortName?: string | null;
  status: AccountStatus;
  roles: AppRole[];
};

// The Hub's real login goes through an httpOnly cookie (see src/routes/auth.tsx),
// which the browser's Supabase SDK never sees on its own. Without a bridged
// session, every supabase.from(...) call from the browser runs as the anon
// role and gets silently empty-filtered by RLS. New logins bridge immediately
// (auth.tsx); this covers sessions that started before that existed.
async function bridgeSupabaseSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  const response = await fetch("/api/auth/session", { credentials: "include" }).catch(() => null);
  if (!response?.ok) return;
  const body = await response.json().catch(() => null);
  if (body?.session?.access_token && body?.session?.refresh_token) {
    await supabase.auth.setSession({
      access_token: body.session.access_token,
      refresh_token: body.session.refresh_token,
    });
  }
}

/*
 * Profil connecté, partagé par toute l'app.
 *
 * Avant : chaque composant qui appelait useAuth() refaisait son propre
 * fetch("/api/auth/me") (18 composants), en plus de celui du beforeLoad à
 * chaque changement de page. Maintenant une seule requête est partagée et
 * réutilisée pendant 60 s ; connexion et déconnexion rechargent la page, ce
 * qui vide ce cache.
 */
const ME_TTL_MS = 60_000;
let mePromise: Promise<AuthUser | null> | null = null;
let meFetchedAt = 0;
let meValue: AuthUser | null | undefined;

export function fetchMe(): Promise<AuthUser | null> {
  if (mePromise && Date.now() - meFetchedAt < ME_TTL_MS) return mePromise;
  meFetchedAt = Date.now();
  const p = fetch("/api/auth/me", { credentials: "include" }).then(async (response) => {
    const body = await response.json().catch(() => null);
    const user: AuthUser | null = response.ok && body?.user ? body.user : null;
    meValue = user;
    if (user) void bridgeSupabaseSession();
    return user;
  });
  // Erreur réseau : on ne garde pas la promesse rejetée en cache.
  p.catch(() => {
    if (mePromise === p) mePromise = null;
  });
  mePromise = p;
  return p;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(meValue ?? null);
  const [loading, setLoading] = useState(meValue === undefined);

  useEffect(() => {
    let mounted = true;
    fetchMe()
      .then((u) => {
        if (mounted) setUser(u);
      })
      .catch(() => {
        if (mounted) setUser(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const roles = user?.roles ?? [];
  const hasRole = (r: AppRole) => roles.includes(r);
  const isAdmin = hasRole("admin");
  const canManage = isAdmin || hasRole("manager");
  /** Associés JEITINHO (Luan, Patricia) : tout le périmètre conciergerie, pas AFRO LOVE. */
  const isAssocie = hasRole("associe");
  const canOperate = canManage || isAssocie;
  const canEditContent = canManage || hasRole("redacteur_chef") || hasRole("redacteur");
  const isPending = user?.status === "pending_validation";
  const isRejected = user?.status === "rejected";

  return {
    user,
    roles,
    status: user?.status ?? null,
    loading,
    hasRole,
    isAdmin,
    canManage,
    canOperate,
    isAssocie,
    canEditContent,
    isPending: Boolean(isPending),
    isRejected: Boolean(isRejected),
  };
}

export const MODULE_ACCESS: Record<string, AppRole[]> = {
  dashboard: [
    "admin",
    "manager",
    "redacteur_chef",
    "redacteur",
    "auteur",
    "guide",
    "prestataire",
    "community_manager",
    "associe",
  ],
  crm: ["admin", "manager", "associe"],
  "boite-reception": ["admin", "manager", "associe"],
  clients: ["admin", "manager", "associe"],
  voyages: ["admin", "manager", "associe"],
  devis: ["admin", "manager", "associe"],
  experiences: ["admin", "manager", "redacteur_chef", "associe"],
  contenus: ["admin", "manager", "redacteur_chef", "redacteur", "auteur", "community_manager"],
  blog: ["admin", "manager", "redacteur_chef", "redacteur", "auteur"],
  mediatheque: ["admin", "manager", "redacteur_chef", "redacteur", "community_manager"],
  /** Demandes de l'équipe à Rafael (community manager : les siennes ; gestionnaires : toutes). */
  demandes: ["admin", "manager", "community_manager"],
  partenaires: ["admin", "manager", "associe"],
  services: ["admin", "manager", "associe"],
  billetterie: ["admin", "manager", "associe"],
  calendrier: [
    "admin",
    "manager",
    "redacteur_chef",
    "redacteur",
    "auteur",
    "guide",
    "prestataire",
    "associe",
  ],
  analytics: ["admin", "manager"],
  parametres: ["admin", "manager"],
  "a-valider": ["admin", "manager"],
  messages: ["admin"],
  agents: ["admin", "manager"],
  evenements: ["admin", "manager"],
  whatsapp: ["admin", "manager", "redacteur_chef", "redacteur"],
  manuel: ["admin", "manager", "associe"],
  distribution: ["admin", "manager", "associe"],
  audience: ["admin", "manager"],
  finances: ["admin", "manager"],
  /** Registre des parts de l'association (pas de lecture pour les autres rôles). */
  associes: ["admin", "manager", "associe"],
  /** Manifeste du jour : guides et prestataires voient les sorties qui leur sont assignées. */
  manifest: ["admin", "manager", "associe", "guide", "prestataire"],
  dispatch: ["admin", "manager", "associe", "guide", "prestataire"],
  tarifs: ["admin", "manager", "associe"],
};

export function canAccessModule(module: string, roles: AppRole[]) {
  return (MODULE_ACCESS[module] ?? []).some((role) => roles.includes(role));
}

/** Prénom affiché pour la personne connectée : jamais « Rafael » en dur. */
export function displayName(
  user: Pick<AuthUser, "shortName" | "fullName" | "email"> | null | undefined,
) {
  if (!user) return "";
  return (
    user.shortName?.trim() || user.fullName?.trim().split(/\s+/)[0] || user.email.split("@")[0]
  );
}

/** Profil d'usage, qui décide de l'accueil et de la barre mobile. */
export type ProfileKind = "pilotage" | "media" | "cm" | "terrain" | "autre";
export function profileKind(roles: AppRole[]): ProfileKind {
  if (roles.includes("admin") || roles.includes("manager") || roles.includes("associe"))
    return "pilotage";
  if (roles.includes("community_manager")) return "cm";
  if (roles.some((r) => r === "redacteur_chef" || r === "redacteur" || r === "auteur"))
    return "media";
  if (roles.some((r) => r === "guide" || r === "prestataire")) return "terrain";
  return "autre";
}
