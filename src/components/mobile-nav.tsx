import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  Inbox,
  Images,
  Library,
  Menu,
  Plane,
  ListChecks,
  Waypoints,
  MessageCircle,
  Send,
  Sun,
} from "lucide-react";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { canAccessModule, profileKind, useAuth } from "@/hooks/use-auth";
import { CREATE } from "@/components/app-sidebar";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { t } from "@/lib/i18n";
import { fetchSidebarBadges } from "@/lib/ops/cockpit";
import { navLabel } from "@/lib/nav-labels";

type NavItem = { to: string; module: string; icon: typeof Sun; badge: string | null };

/* Noms : lib/nav-labels.ts (mêmes noms que le menu et le titre de page). */
const MEDIA_ITEMS: NavItem[] = [
  { to: "/dashboard", module: "dashboard", icon: Sun, badge: null },
  { to: "/contenus", module: "contenus", icon: Library, badge: null },
  { to: "/blog", module: "blog", icon: BookOpen, badge: null },
  { to: "/whatsapp", module: "whatsapp", icon: MessageCircle, badge: null },
];

const CM_ITEMS: NavItem[] = [
  { to: "/dashboard", module: "dashboard", icon: Sun, badge: null },
  { to: "/contenus", module: "contenus", icon: Library, badge: null },
  { to: "/mediatheque", module: "mediatheque", icon: Images, badge: null },
  { to: "/demandes", module: "demandes", icon: Send, badge: null },
];

const TERRAIN_ITEMS: NavItem[] = [
  { to: "/dashboard", module: "dashboard", icon: Sun, badge: null },
  { to: "/manifest", module: "manifest", icon: ListChecks, badge: null },
  { to: "/dispatch", module: "dispatch", icon: Waypoints, badge: null },
  { to: "/calendrier", module: "calendrier", icon: Calendar, badge: null },
];

/** Associés : le quotidien conciergerie, sans la file « À valider » réservée à Rafael. */
const ASSOCIE_ITEMS: NavItem[] = [
  { to: "/dashboard", module: "dashboard", icon: Sun, badge: null },
  { to: "/crm", module: "crm", icon: Inbox, badge: "crm" },
  { to: "/voyages", module: "voyages", icon: Plane, badge: null },
];

/** Gestion : 2 onglets, le bouton +, 1 onglet, puis le menu complet. */
const ITEMS: NavItem[] = [
  { to: "/dashboard", module: "dashboard", icon: Sun, badge: null },
  { to: "/a-valider", module: "a-valider", icon: ClipboardCheck, badge: "a-valider" },
  { to: "/crm", module: "crm", icon: Inbox, badge: "crm" },
];

/** Noms courts pour la barre du téléphone (le menu garde les noms complets). */
const SHORT: Record<string, string> = { crm: "Demandes", dispatch: "Dispatch" };

/** Barre d'onglets du téléphone : les écrans du quotidien, le bouton + (créer) et le menu complet. */
export function MobileNav() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { setOpenMobile } = useSidebar();
  const [createOpen, setCreateOpen] = useState(false);
  const { canManage, canOperate, roles } = useAuth();
  const kind = profileKind(roles);
  const { data: badges = {} } = useQuery({
    queryKey: ["sidebar-badges"],
    queryFn: fetchSidebarBadges,
    enabled: canOperate,
    refetchInterval: 120_000,
  });

  const items = canManage
    ? ITEMS
    : canOperate
      ? ASSOCIE_ITEMS
      : kind === "media"
        ? MEDIA_ITEMS
        : kind === "cm"
          ? CM_ITEMS
          : kind === "terrain"
            ? TERRAIN_ITEMS
            : [];
  if (!items.length) return null;

  // Bouton + au centre de la barre quand la personne peut créer quelque chose.
  const creatable = CREATE.filter((c) => canAccessModule(c.module, roles));
  const half = Math.ceil(items.length / 2);
  const cols = items.length + 1 + (creatable.length ? 1 : 0);

  const renderItem = (item: NavItem) => {
    const active = path === item.to || path.startsWith(item.to + "/");
    const n = item.badge ? (badges[item.badge] ?? 0) : 0;
    return (
      <li key={item.to}>
        <Link
          to={item.to}
          className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
            active
              ? "text-foreground before:absolute before:top-0 before:h-[3px] before:w-8 before:rounded-b before:bg-primary [&>svg]:text-primary"
              : "text-muted-foreground"
          }`}
        >
          <item.icon className="h-5 w-5" />
          <span className="px-0.5 text-center leading-tight">
            {SHORT[item.module] ? t(SHORT[item.module]) : navLabel(item.module, { canManage, kind })}
          </span>
          {n > 0 && (
            <span className="absolute right-[18%] top-2 min-w-4 rounded-full bg-primary px-1 text-center text-[11px] font-semibold leading-4 text-primary-foreground">
              {n > 99 ? "99+" : n}
            </span>
          )}
        </Link>
      </li>
    );
  };

  return (
    <>
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 shadow-[0_-8px_24px_-16px_rgb(34_30_26/0.25)] backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Navigation principale"
    >
      <ul
        className="grid"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {items.slice(0, half).map(renderItem)}
        {creatable.length > 0 && (
          <li className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              aria-label={t("Créer")}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_rgb(177_93_54/0.7)] transition-transform active:scale-95"
            >
              <Plus className="h-6 w-6" />
            </button>
          </li>
        )}
        {items.slice(half).map(renderItem)}
        <li>
          <button
            type="button"
            onClick={() => setOpenMobile(true)}
            className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground"
          >
            <Menu className="h-5 w-5" />
            <span className="leading-none">Menu</span>
          </button>
        </li>
      </ul>
    </nav>
    <Drawer open={createOpen} onOpenChange={setCreateOpen}>
      <DrawerContent className="md:hidden">
        <DrawerHeader className="text-left">
          <DrawerTitle>{t("Créer")}</DrawerTitle>
          <DrawerDescription>{t("Qu'est-ce que tu veux ajouter ?")}</DrawerDescription>
        </DrawerHeader>
        <ul className="grid gap-2 px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {creatable.map((c) => (
            <li key={c.url}>
              <Link
                to={c.url}
                onClick={() => setCreateOpen(false)}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 transition-colors active:bg-muted"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <c.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold">{t(c.label)}</span>
                  <span className="block truncate text-[12.5px] text-muted-foreground">{t(c.hint)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
    </>
  );
}
