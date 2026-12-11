import * as React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarClock,
  ClipboardCheck,
  FileText,
  Handshake,
  Inbox,
  Newspaper,
  PartyPopper,
  Store,
  UserPlus,
  Users,
  Wallet,
  Waypoints,
} from "lucide-react";
import { SOURCE_LABEL, needsStaff, type DispatchItem } from "@/lib/ops/dispatch-rules";
import { TimeEditor } from "@/components/ops/time-editor";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/page-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { displayName, profileKind, useAuth } from "@/hooks/use-auth";
import { MediaHome } from "@/components/home/media-home";
import { CmHome } from "@/components/home/cm-home";
import { TerrainHome } from "@/components/home/terrain-home";
import { TodayPosts } from "@/components/home/today-posts";
import { fetchCockpit, type AgentHealth } from "@/lib/ops/cockpit";
import { fmtDateTime, fmtMoney } from "@/lib/ops/ops";
import { LoadingRows } from "@/components/loading-rows";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: CockpitPage,
  head: () => ({ meta: [{ title: "Aujourd'hui — JEITINHO" }] }),
});

const TZ = "America/Sao_Paulo";

function when(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  const day = (x: Date) => x.toLocaleDateString("fr-CA", { timeZone: TZ });
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86_400_000);
  const time = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
  if (day(d) === day(today)) return `Aujourd'hui ${time}`;
  if (day(d) === day(tomorrow)) return `Demain ${time}`;
  return fmtDateTime(iso);
}

type TileProps = React.ComponentProps<typeof Tile>;

/**
 * Ce qui demande une action passe en tuiles ; le reste (compteurs à zéro) se range
 * dans une seule ligne discrète « À jour », toujours cliquable.
 */
function TileGrid({ children }: { children: React.ReactNode }) {
  const tiles = (React.Children.toArray(children) as React.ReactElement<TileProps>[]).filter(Boolean);
  const active = tiles.filter((c) => c.props.error || c.props.value > 0);
  const calm = tiles.filter((c) => !c.props.error && c.props.value === 0);
  return (
    <div className="space-y-3">
      {active.length > 0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">{active}</div>
      ) : (
        <Card className="p-5 text-[14px] text-muted-foreground">Tout est à jour. Rien n'attend ton action.</Card>
      )}
      {calm.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[12.5px] text-muted-foreground">
          <span className="mr-1 font-medium text-foreground/70">À jour :</span>
          {calm.map((c) => (
            <Link
              key={c.props.label}
              to={c.props.to}
              search={c.props.search as never}
              className="rounded-full border border-border bg-card px-2.5 py-0.5 transition-colors hover:border-foreground/25 hover:text-foreground"
            >
              {c.props.label}
            </Link>
          ))}
        </p>
      )}
    </div>
  );
}

function Tile({
  to,
  search,
  icon: Icon,
  label,
  value,
  tone = "default",
  hint,
  error,
}: {
  to: string;
  search?: Record<string, string>;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone?: "default" | "alert";
  hint?: string;
  /** Erreur de chargement de ce bloc : la tuile affiche « — » et l'erreur au survol. */
  error?: string;
}) {
  const hot = !error && tone === "alert" && value > 0;
  return (
    <Link
      to={to}
      search={search as never}
      className="group"
      title={error ? `Chargement impossible : ${error}` : undefined}
    >
      <Card
        className={`relative flex h-full flex-col items-start gap-2 overflow-hidden p-3.5 sm:flex-row sm:gap-3 sm:p-4 transition-[border-color,box-shadow] group-hover:border-foreground/20 group-hover:shadow-[0_4px_16px_-8px_rgb(34_30_26/0.18)] ${
          hot ? "before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-primary" : ""
        }`}
      >
        <div
          className={`rounded-lg p-2 ${hot ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[28px] leading-none">{error ? "—" : value}</p>
          <p className="mt-1.5 line-clamp-2 text-[13px] font-medium leading-snug text-foreground/80">{label}</p>
          {error ? (
            <p className="truncate text-[11px] text-destructive">Erreur de chargement</p>
          ) : (
            hint && <p className="truncate text-[11px] text-muted-foreground/80">{hint}</p>
          )}
        </div>
        <ArrowRight className="hidden h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 sm:block" />
      </Card>
    </Link>
  );
}

const AGENT_TONE: Record<AgentHealth["state"], string> = {
  ok: "bg-emerald-500",
  attention: "bg-amber-500",
  silence: "bg-muted-foreground/40",
};

function CockpitPage() {
  const { canManage, canOperate, user, roles, loading: authLoading } = useAuth();
  const name = displayName(user);
  const kind = profileKind(roles);
  const { data, isLoading, error } = useQuery({
    queryKey: ["cockpit"],
    queryFn: fetchCockpit,
    enabled: canOperate,
    refetchInterval: 120_000,
  });
  // Sorties confirmées des 14 prochains jours sans personne ni prestataire (dispatch).
  const toStaff = useQuery({
    queryKey: ["cockpit-to-staff"],
    enabled: canOperate,
    refetchInterval: 300_000,
    queryFn: async () => {
      const from = new Date().toLocaleDateString("fr-CA", { timeZone: TZ });
      const to = new Date(Date.now() + 14 * 86400_000).toLocaleDateString("fr-CA", { timeZone: TZ });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: rows, error: e } = await (supabase as any).rpc("dispatch_list", { p_from: from, p_to: to });
      if (e) throw new Error(e.message);
      return ((rows ?? []) as DispatchItem[]).filter(needsStaff).length;
    },
  });
  const qc = useQueryClient();
  const field48 = useQuery({
    queryKey: ["cockpit-field48"],
    enabled: canOperate,
    refetchInterval: 300_000,
    queryFn: async () => {
      const from = new Date().toLocaleDateString("fr-CA", { timeZone: TZ });
      const to = new Date(Date.now() + 2 * 86400_000).toLocaleDateString("fr-CA", { timeZone: TZ });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: rows, error: e } = await (supabase as any).rpc("dispatch_list", { p_from: from, p_to: to });
      if (e) throw new Error(e.message);
      return ((rows ?? []) as DispatchItem[]).filter((i) => i.confirmed || i.done);
    },
  });
  const team = useQuery({
    queryKey: ["dispatch-team"],
    enabled: canOperate,
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: rows } = await (supabase as any).rpc("dispatch_team");
      return (rows ?? []) as { user_id: string; name: string }[];
    },
  });
  const teamNames = new Map((team.data ?? []).map((p) => [p.user_id, p.name.split(" ")[0]]));
  const pendingUsers = useQuery({
    queryKey: ["pending-users-count"],
    enabled: canManage,
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { count } = await (supabase as any)
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending_validation");
      return (count as number) ?? 0;
    },
  });

  const hour = Number(
    new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: TZ }),
  );
  const greet = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const dateLabel = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TZ,
  });

  const hello = name ? `${greet}, ${name}.` : `${greet}.`;

  if (authLoading)
    return (
      <PageShell eyebrow={dateLabel} title={hello}>
        <LoadingRows />
      </PageShell>
    );

  if (!canOperate)
    return (
      <PageShell
        eyebrow={dateLabel}
        title={hello}
        description={
          kind === "media"
            ? "Ton plan média : ce qu'il faut publier, produire et programmer."
            : kind === "cm"
              ? "Tes postages, les soirées et ce que tu attends de Rafael."
              : kind === "terrain"
                ? "Tes prochaines sorties avec JEITINHO."
                : undefined
        }
      >
        {kind === "media" ? (
          <MediaHome />
        ) : kind === "cm" ? (
          <CmHome />
        ) : kind === "terrain" ? (
          <TerrainHome />
        ) : (
          <Card className="p-6 text-sm text-muted-foreground">
            Utilise le menu pour accéder à tes modules.
          </Card>
        )}
      </PageShell>
    );

  const silentAgents = data?.agents.filter((a) => a.state !== "ok") ?? [];
  const field = field48.data ?? [];
  const toDo =
    (data?.tasks.length ?? 0) +
    (data?.newRequests ?? 0) +
    (data?.quotesToChase.length ?? 0) +
    (toStaff.data ?? 0);
  const summary = !data
    ? "Je prépare ta journée…"
    : toDo === 0
      ? "Tout est à jour. Rien n'attend ton action."
      : data.newRequests > 0
        ? `${data.newRequests} nouvelle${data.newRequests > 1 ? "s" : ""} demande${data.newRequests > 1 ? "s" : ""} client${data.newRequests > 1 ? "s" : ""} à traiter en priorité.`
        : `${toDo} chose${toDo > 1 ? "s" : ""} t'attend${toDo > 1 ? "ent" : ""} aujourd'hui.`;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      {/* Bandeau d'accueil : la journée en une phrase et les raccourcis du quotidien */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-[linear-gradient(135deg,var(--cream)_0%,color-mix(in_oklab,var(--peach)_45%,var(--cream))_100%)] p-5 sm:p-7">
        <p className="text-[12.5px] font-medium capitalize text-foreground/60">{dateLabel}</p>
        <h1 className="mt-1 text-[28px] leading-tight sm:text-[36px]">{hello}</h1>
        <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-foreground/75">{summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {(data?.tasks.length ?? 0) > 0 && (
            <Link
              to="/a-valider"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-[13.5px] font-semibold text-primary-foreground shadow-[0_6px_16px_-8px_rgb(177_93_54/0.8)] transition-colors hover:bg-[color-mix(in_oklab,var(--primary)_88%,black)]"
            >
              <ClipboardCheck className="h-4 w-4" />
              Envoyer les messages ({data?.tasks.length})
            </Link>
          )}
          <QuickLink to="/clients/new" icon={UserPlus} label="Nouveau client" />
          <QuickLink to="/crm/leads/new" icon={Inbox} label="Nouvelle demande" />
          <QuickLink to="/devis/new" icon={FileText} label="Nouveau devis" />
        </div>
      </section>

      {(pendingUsers.data ?? 0) > 0 && (
        <Link
          to="/parametres/utilisateurs"
          className="mt-4 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm hover:bg-primary/10"
        >
          <span>
            {pendingUsers.data} compte{(pendingUsers.data ?? 0) > 1 ? "s" : ""} en attente de
            validation
          </span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
      {isLoading && (
        <div className="mt-6">
          <LoadingRows />
        </div>
      )}
      {error && (
        <Card className="mt-6 border-destructive/40 p-4 text-sm">{(error as Error).message}</Card>
      )}

      {data && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-6">
            {/* À traiter : seulement ce qui demande une action, le reste en une ligne « À jour » */}
            <section>
              <h2 className="mb-3 text-[13px] font-semibold text-foreground">À traiter</h2>
              <TileGrid>
                <Tile
                  to="/crm"
                  icon={Inbox}
                  label="Nouvelles demandes clients"
                  value={data.newRequests}
                  error={data.errors.newRequests}
                  tone="alert"
                />
                <Tile
                  to="/a-valider"
                  icon={ClipboardCheck}
                  label="Messages à envoyer"
                  value={data.tasks.length}
                  error={data.errors.tasks}
                  tone="alert"
                  hint={data.tasksByKind
                    .slice(0, 2)
                    .map((k) => `${k.n} ${k.label.toLowerCase()}`)
                    .join(" · ")}
                />
                <Tile
                  to="/devis"
                  search={{ statut: "relance" }}
                  icon={FileText}
                  label="Devis à relancer"
                  value={data.quotesToChase.length}
                  error={data.errors.quotesToChase}
                  tone="alert"
                />
                <Tile
                  to="/dispatch"
                  icon={Waypoints}
                  label="Sorties sans guide (14 j)"
                  value={toStaff.data ?? 0}
                  error={toStaff.error ? (toStaff.error as Error).message : undefined}
                  tone="alert"
                />
                <Tile
                  to="/finances"
                  icon={Wallet}
                  label="Devis acceptés non soldés"
                  value={data.quotesUnpaid.length}
                  error={data.errors.quotesUnpaid}
                />
                <Tile
                  to="/partenaires"
                  search={{ focus: "candidatures" }}
                  icon={Handshake}
                  label="Candidatures partenaires"
                  value={data.newApplications}
                  error={data.errors.newApplications}
                  tone="alert"
                />
                <Tile
                  to="/partenaires"
                  search={{ focus: "relancer" }}
                  icon={Users}
                  label="Partenaires à relancer"
                  value={data.partnersToChase}
                  error={data.errors.partnersToChase}
                />
                <Tile
                  to="/distribution"
                  search={{ filtre: "a_corriger" }}
                  icon={Store}
                  label="Fiches GetYourGuide à corriger"
                  value={data.listingsToFix}
                  error={data.errors.listingsToFix}
                  tone="alert"
                />
                <Tile
                  to="/contenus"
                  search={{ retard: "1" }}
                  icon={Newspaper}
                  label="Contenus en retard"
                  value={data.editorialLate}
                  error={data.errors.editorialLate}
                />
              </TileGrid>
            </section>

            {/* Prochaines actions : relances de devis puis messages, par échéance */}
            <Card className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Prochaines actions</h2>
                <Link to="/a-valider" className="text-xs font-medium text-primary hover:underline">
                  Tout voir
                </Link>
              </div>
              {data.tasks.length === 0 && data.quotesToChase.length === 0 ? (
                <p className="text-sm text-muted-foreground">Rien en attente. Bien joué.</p>
              ) : (
                <ul className="divide-y divide-border/60">
                  {data.quotesToChase.slice(0, 3).map((q) => (
                    <li key={q.id}>
                      <Link
                        to="/devis/$id"
                        params={{ id: q.id }}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary"
                      >
                        <span className="min-w-0 truncate">
                          <Badge variant="outline" className="mr-2">
                            Relance devis
                          </Badge>
                          {q.number} · {q.title}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {fmtMoney(q.total_amount, q.currency ?? "EUR")}
                        </span>
                      </Link>
                    </li>
                  ))}
                  {data.tasks.slice(0, 6).map((t) => (
                    <li key={t.id}>
                      <Link
                        to="/a-valider"
                        search={{ task: t.id } as never}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary"
                      >
                        <span className="min-w-0 truncate">{t.title}</span>
                        <span
                          className={`shrink-0 text-xs ${
                            new Date(t.due_at) < new Date()
                              ? "text-destructive"
                              : "text-muted-foreground"
                          }`}
                        >
                          {when(t.due_at)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Réseaux et groupe WhatsApp */}
            <TodayPosts />
          </div>

          <aside className="space-y-6">
            {/* Prochaine soirée */}
            {data.nextEvent ? (
              <Link to="/evenements" search={{ id: data.nextEvent.id }} className="block">
                <Card className="overflow-hidden transition-shadow hover:shadow-[0_8px_24px_-12px_rgb(34_30_26/0.25)]">
                  <div className="bg-ink px-5 py-4 text-cream">
                    <p className="flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-wider text-peach">
                      <PartyPopper className="h-3.5 w-3.5" />
                      Prochaine soirée · J-
                      {Math.max(
                        0,
                        Math.ceil((new Date(data.nextEvent.starts_at).getTime() - Date.now()) / 86_400_000),
                      )}
                    </p>
                    <h2 className="mt-1 font-display text-[22px] leading-tight">{data.nextEvent.name}</h2>
                    <p className="mt-0.5 text-[12.5px] text-cream/70">
                      {when(data.nextEvent.starts_at)} · {data.nextEvent.venue}
                    </p>
                  </div>
                  {data.nextEvent.presale_target ? (
                    <div className="p-5">
                      <div className="flex items-baseline justify-between">
                        <p className="font-display text-[28px] leading-none">{data.nextEvent.sold}</p>
                        <p className="text-xs text-muted-foreground">
                          objectif {data.nextEvent.presale_target} en prévente
                        </p>
                      </div>
                      <Progress
                        className="mt-3"
                        value={Math.min(100, (data.nextEvent.sold / data.nextEvent.presale_target) * 100)}
                      />
                    </div>
                  ) : (
                    <p className="p-5 text-sm text-muted-foreground">{data.nextEvent.sold} billets vendus</p>
                  )}
                </Card>
              </Link>
            ) : (
              <Card className="p-5">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <PartyPopper className="h-4 w-4 text-primary" />
                  Soirées
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Aucune soirée à venir n'est enregistrée dans le hub, donc les ventes de billets ne
                  s'affichent pas ici.
                </p>
                <Link
                  to="/evenements"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  Ajouter une soirée <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            )}

            {/* Sur le terrain : les sorties confirmées des 48 h */}
            <Card className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold">Sur le terrain · 48 h</h2>
                <Link
                  to="/dispatch"
                  className="ml-auto text-[12.5px] font-medium text-muted-foreground hover:text-foreground"
                >
                  Dispatch
                </Link>
              </div>
              {field.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucune sortie confirmée d'ici après-demain.</p>
              ) : (
                <ol className="space-y-3">
                  {field.map((i) => (
                    <li
                      key={`${i.source}:${i.source_id}:${i.item_index}`}
                      className={`border-l-2 pl-3 ${needsStaff(i) ? "border-destructive" : "border-primary/40"}`}
                    >
                      <p className="flex items-center gap-2 text-[12.5px] font-semibold">
                        <span className="capitalize">
                          {new Date(`${i.day}T12:00:00Z`).toLocaleDateString("fr-FR", {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            timeZone: "UTC",
                          })}
                        </span>
                        <TimeEditor
                          source={i.source}
                          id={i.source_id}
                          index={i.item_index}
                          day={i.day}
                          label={i.time_label}
                          canEdit={canOperate}
                          onSaved={() => void qc.invalidateQueries({ queryKey: ["cockpit-field48"] })}
                        />
                      </p>
                      <p className="truncate text-sm">{i.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[i.pax ? `${i.pax} pers.` : null, i.client_name, SOURCE_LABEL[i.source] ?? i.source]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <p
                        className={`text-xs font-medium ${needsStaff(i) ? "text-destructive" : "text-foreground/70"}`}
                      >
                        {i.assignee_id
                          ? `Guide : ${teamNames.get(i.assignee_id) ?? "assigné"}`
                          : i.partner_id
                            ? "Prestataire externe"
                            : "Sans guide"}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </Card>

            {/* Agents : une ligne quand tout va bien, le détail sinon */}
            <Link to="/agents" className="block">
              <Card className="p-4 transition-colors hover:bg-muted/40">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-semibold">Agents</h2>
                  {silentAgents.length > 0 ? (
                    <span className="ml-auto flex items-center gap-1 text-xs text-amber-700">
                      <AlertTriangle className="h-3 w-3" />
                      {silentAgents.length} à vérifier
                    </span>
                  ) : (
                    <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Tous actifs
                    </span>
                  )}
                </div>
                {silentAgents.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {silentAgents.slice(0, 4).map((a) => (
                      <li key={a.key} className="flex items-center gap-2 text-xs">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${AGENT_TONE[a.state]}`} />
                        <span className="min-w-0 flex-1 truncate">{a.name}</span>
                        <span className="shrink-0 text-muted-foreground">
                          {a.last ? when(a.last.started_at) : "jamais"}
                        </span>
                      </li>
                    ))}
                    {silentAgents.length > 4 && (
                      <li className="text-xs text-muted-foreground">
                        et {silentAgents.length - 4} autre{silentAgents.length - 4 > 1 ? "s" : ""}
                      </li>
                    )}
                  </ul>
                )}
              </Card>
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

function QuickLink({
  to,
  icon: Icon,
  label,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-foreground/15 bg-card/80 px-4 text-[13.5px] font-medium backdrop-blur transition-colors hover:border-foreground/30 hover:bg-card"
    >
      <Icon className="h-4 w-4 text-primary" />
      {label}
    </Link>
  );
}
