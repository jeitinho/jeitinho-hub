/* eslint-disable @typescript-eslint/no-explicit-any -- typage historique (lignes Supabase lues en any) */
import { createFileRoute, Link } from "@tanstack/react-router";
import { ReadinessCard } from "@/components/trips/readiness-card";
import { defaultTripTab, tripReadiness } from "@/lib/trips/readiness";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/page-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuoteImportBanner } from "@/components/trips/quote-import-banner";
import { countdownLabel, formatTripRange, todayRio } from "@/lib/trips/list-rules";
import {
  ArrowLeft,
  Plus,
  Users,
  Wallet,
  ClipboardList,
  Wrench,
  CheckCircle2,
  Ticket,
  Pencil,
  Trash2,
  Save,
  X,
  Sparkles,
  Compass,
  Luggage,
  CalendarDays,
  BarChart3,
} from "lucide-react";
import { toast } from "sonner";
import { TripExperiencePicker } from "@/components/trips/experience-picker-v2";
import { TripServicePicker } from "@/components/trips/service-picker";
import { TripTicketPicker } from "@/components/trips/ticket-picker";
import { TripActivityEditor } from "@/components/trips/activity-editor";
import { TripLogisticsTab } from "@/components/trips/trip-logistics-tab";
import { TripPlanningTab, type PlanningActivity } from "@/components/trips/trip-planning-tab";
import { TripSummaryTab } from "@/components/trips/trip-summary-tab";
import { PaymentsBlock } from "@/components/payments/payments-block";
import { attachMatchedActivities } from "@/lib/trips/create-trip-from-prospect";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatMoney, quoteStatusLabel } from "@/lib/quotes/status";
import {
  ACTIVITY_STATUSES,
  TRIP_STATUSES,
  activityStatusLabel,
  displayTripStatus,
} from "@/lib/trips/status";
import { confirmAction } from "@/components/confirm-dialog";

export const Route = createFileRoute("/_authenticated/voyages/$id")({
  validateSearch: (s: Record<string, unknown>): { onglet?: string } =>
    typeof s.onglet === "string" ? { onglet: s.onglet } : {},
  component: TripDetail,
  head: () => ({ meta: [{ title: "Voyage — JEITINHO" }] }),
});
type ActivityStatus = (typeof ACTIVITY_STATUSES)[number]["value"];
type TripStatus = "draft" | "confirmed" | "in_progress" | "completed" | "cancelled";
const isTripStatus = (value: string): value is TripStatus =>
  TRIP_STATUSES.some((s) => s.value === value);
const fmt = (v?: string | null) =>
  v
    ? new Date(v).toLocaleString("fr-FR", {
        timeZone: "America/Sao_Paulo",
        dateStyle: "short",
        timeStyle: "short",
      })
    : "Date à définir";
const fmtAmount = (v: number | string | null | undefined, currency: string) =>
  formatMoney(Number(v ?? 0), (currency || "EUR").toUpperCase());

function Money({
  label,
  value,
  currency,
  highlight = false,
  unknown = false,
  hint,
}: {
  label: string;
  value: number;
  currency: string;
  highlight?: boolean;
  /** Montant non calculable (données manquantes) : on affiche « — » plutôt qu'un faux zéro. */
  unknown?: boolean;
  hint?: string;
}) {
  return (
    <Card className={highlight && !unknown ? "border-primary/20 bg-primary/5 p-4" : "p-4"}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 text-xl font-semibold tabular-nums ${unknown ? "text-muted-foreground" : ""}`}>
        {unknown ? "—" : fmtAmount(value, currency)}
      </p>
      {hint && <p className="mt-0.5 text-[12px] text-amber-700">{hint}</p>}
    </Card>
  );
}

function TripDetail() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const qc = useQueryClient();
  const [travelerName, setTravelerName] = useState("");
  const [travelerRole, setTravelerRole] = useState("Voyageur");
  const [travelerPhone, setTravelerPhone] = useState("");
  const [travelerNotes, setTravelerNotes] = useState("");
  const [editingTrip, setEditingTrip] = useState(false);
  const [editingActivity, setEditingActivity] = useState<string | null>(null);
  const [editingTraveler, setEditingTraveler] = useState<string | null>(null);
  const [travelerDraft, setTravelerDraft] = useState({
    full_name: "",
    role: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [matchingActivities, setMatchingActivities] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["trip", id],
    queryFn: async () => {
      const [tripR, travelersR, activitiesR] = await Promise.all([
        supabase.from("trips").select("*").eq("id", id).single(),
        supabase.from("trip_travelers").select("*").eq("trip_id", id).order("created_at"),
        supabase
          .from("trip_activities")
          .select("*")
          .eq("trip_id", id)
          .order("scheduled_start", { ascending: true, nullsFirst: false }),
      ]);
      if (tripR.error) throw tripR.error;
      if (travelersR.error) throw travelersR.error;
      if (activitiesR.error) throw activitiesR.error;
      const trip = tripR.data;
      const travelers = travelersR.data ?? [];
      const activities = activitiesR.data ?? [];
      const client = trip.client_id
        ? (
            await supabase
              .from("clients")
              .select("id,full_name,email,phone,created_at")
              .eq("id", trip.client_id)
              .maybeSingle()
          ).data
        : null;
      const partnerIds = [
        ...new Set(
          activities
            .map((a) => a.partner_id)
            .filter((partnerId): partnerId is string => partnerId !== null),
        ),
      ];
      const partners = partnerIds.length
        ? ((await supabase.from("partners").select("id,name,phone").in("id", partnerIds)).data ??
          [])
        : [];
      const partnerMap = new Map(partners.map((p) => [p.id, p]));
      const sourceQuote = trip.quote_id
        ? ((
            await supabase
              .from("quotes")
              .select("id,number,reference,title,status,total_amount,currency,deposit_pct")
              .eq("id", trip.quote_id)
              .maybeSingle()
          ).data ?? null)
        : null;
      const sourceProspect = trip.source_prospect_id
        ? ((
            await supabase
              .from("prospects")
              .select("id,name,activities")
              .eq("id", trip.source_prospect_id)
              .maybeSingle()
          ).data ?? null)
        : null;
      const clientNumber = trip.client_id
        ? ((
            await supabase
              .from("clients")
              .select("id", { count: "exact", head: true })
              .lte("created_at", client?.created_at ?? new Date().toISOString())
          ).count ?? null)
        : null;
      const guides = (await supabase.from("user_roles").select("user_id").eq("role", "guide"))
        .data as { user_id: string }[] | null;
      const guideIds = (guides ?? []).map((g) => g.user_id);
      const guideProfiles = guideIds.length
        ? ((await supabase.from("profiles").select("id,full_name,email").in("id", guideIds)).data ??
          [])
        : [];
      return {
        trip,
        travelers,
        activities: activities.map((a) => ({
          ...a,
          partner: a.partner_id ? (partnerMap.get(a.partner_id) ?? null) : null,
        })),
        client,
        sourceQuote,
        sourceProspect,
        clientNumber,
        guides: guideProfiles as { id: string; full_name: string | null; email: string }[],
      };
    },
  });

  if (isLoading)
    return (
      <PageShell title="Chargement du voyage…">
        <Card className="h-64 animate-pulse bg-muted/50" />
      </PageShell>
    );
  if (error || !data)
    return (
      <PageShell title="Voyage introuvable">
        <Card className="border-destructive/40 p-8">
          {error instanceof Error ? error.message : "Impossible de charger ce voyage."}
        </Card>
      </PageShell>
    );

  const readiness = tripReadiness({
    trip: data.trip,
    travelersCount: data.travelers.length,
    activities: data.activities,
    quoteStatus: data.sourceQuote?.status ?? null,
  });
  const tab =
    search.onglet ?? defaultTripTab(!!data.trip.start_date && !!data.trip.end_date, data.activities.length);
  const openTab = (v: string) =>
    void navigate({ search: { onglet: v } as never, replace: true, resetScroll: false } as never);
  const { trip, travelers, activities, client, sourceQuote, sourceProspect, clientNumber, guides } =
    data;
  const guide = guides.find((g) => g.id === trip.guide_id) ?? null;
  const canMatchActivities =
    !!sourceProspect && (sourceProspect.activities?.length ?? 0) > 0 && activities.length === 0;
  const refresh = () => qc.invalidateQueries({ queryKey: ["trip", id] });
  const matchActivities = async () => {
    if (!sourceProspect) return;
    setMatchingActivities(true);
    try {
      const n = await attachMatchedActivities(
        id,
        trip.party_size,
        sourceProspect.activities ?? [],
        trip.currency ?? "EUR",
      );
      if (n === 0) toast.info("Aucune activité du catalogue ne correspond à la demande.");
      else
        toast.success(`${n} prestation${n > 1 ? "s" : ""} posée${n > 1 ? "s" : ""} « à placer ».`);
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Impossible d'associer les activités.");
    } finally {
      setMatchingActivities(false);
    }
  };
  const totalSale = activities.reduce((s, a) => s + Number(a.sale_price || 0), 0);
  const totalCost = activities.reduce((s, a) => s + Number(a.supplier_cost || 0), 0);
  const totalCommission = activities.reduce((s, a) => s + Number(a.commission_amount || 0), 0);
  const totalMargin = activities.reduce((s, a) => s + Number(a.margin_amount || 0), 0);
  // Prestations vendues dont le coût fournisseur n'a pas été saisi : la marge n'est pas connue.
  const missingCosts = activities.filter(
    (a) =>
      (a.kind ?? "activity") === "activity" &&
      Number(a.sale_price || 0) > 0 &&
      !Number(a.supplier_cost || 0) &&
      !Number(a.margin_amount || 0) &&
      !a.is_offered,
  ).length;
  const experiences = activities.filter((a) => a.activity_type === "experience");
  const services = activities.filter((a) => a.activity_type === "service");
  const tickets = activities.filter((a) => a.activity_type === "ticket");

  const addTraveler = async () => {
    if (!travelerName.trim()) return void toast.error("Renseigne le nom du voyageur.");
    const { error: e } = await supabase.from("trip_travelers").insert({
      trip_id: id,
      full_name: travelerName.trim(),
      role: travelerRole.trim() || "Voyageur",
      phone: travelerPhone.trim() || null,
      notes: travelerNotes.trim() || null,
    });
    if (e) return void toast.error(e.message);
    toast.success("Voyageur ajouté");
    setTravelerName("");
    setTravelerPhone("");
    setTravelerNotes("");
    refresh();
  };

  const startEditTraveler = (t: (typeof travelers)[number]) => {
    setEditingTraveler(t.id);
    setTravelerDraft({
      full_name: t.full_name ?? "",
      role: t.role ?? "",
      phone: t.phone ?? "",
      email: t.email ?? "",
      notes: t.notes ?? "",
    });
  };

  const saveTraveler = async (travelerId: string) => {
    if (!travelerDraft.full_name.trim()) return void toast.error("Renseigne le nom du voyageur.");
    const { error: e } = await supabase
      .from("trip_travelers")
      .update({
        full_name: travelerDraft.full_name.trim(),
        role: travelerDraft.role.trim() || "Voyageur",
        phone: travelerDraft.phone.trim() || null,
        email: travelerDraft.email.trim() || null,
        notes: travelerDraft.notes.trim() || null,
      })
      .eq("id", travelerId);
    if (e) return void toast.error(e.message);
    toast.success("Voyageur mis à jour");
    setEditingTraveler(null);
    refresh();
  };

  const deleteTraveler = async (travelerId: string, name: string) => {
    if (!(await confirmAction(`Retirer ${name} des voyageurs ?`, { confirmLabel: "Retirer" }))) return;
    const { error: e } = await supabase.from("trip_travelers").delete().eq("id", travelerId);
    if (e) return void toast.error(e.message);
    toast.success("Voyageur retiré");
    if (editingTraveler === travelerId) setEditingTraveler(null);
    refresh();
  };

  const cancelTrip = async () => {
    const { error: e } = await supabase.from("trips").update({ status: "cancelled" }).eq("id", id);
    setConfirmCancel(false);
    if (e) return void toast.error(e.message);
    toast.success("Voyage annulé");
    refresh();
    qc.invalidateQueries({ queryKey: ["trips"] });
  };

  const updateActivityStatus = async (activityId: string, status: ActivityStatus) => {
    const payload: {
      status: ActivityStatus;
      client_informed_at?: string;
      completed_at?: string;
    } = { status };
    if (status === "client_informed") payload.client_informed_at = new Date().toISOString();
    if (status === "completed") payload.completed_at = new Date().toISOString();
    const { error: e } = await supabase
      .from("trip_activities")
      .update(payload)
      .eq("id", activityId);
    if (e) return void toast.error(e.message);
    toast.success("Statut mis à jour");
    refresh();
  };

  const deleteActivity = async (activityId: string) => {
    if (!(await confirmAction("Supprimer cette prestation du voyage ?", { confirmLabel: "Supprimer la prestation" }))) return;
    const { error: e } = await supabase.from("trip_activities").delete().eq("id", activityId);
    if (e) return void toast.error(e.message);
    toast.success("Prestation supprimée");
    setEditingActivity(null);
    refresh();
  };

  const updateTrip = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const title = String(fd.get("title") ?? "").trim();
    const start = String(fd.get("start_date") ?? "") || null;
    const end = String(fd.get("end_date") ?? "") || null;
    const rawStatus = String(fd.get("status") ?? trip.status);
    const status = isTripStatus(rawStatus) ? rawStatus : trip.status;
    const rawGuideId = String(fd.get("guide_id") ?? "");
    if (!title) return void toast.error("Le titre est obligatoire.");
    if (start && end && end < start)
      return void toast.error("La date de fin doit être après le début.");
    const { error: e } = await supabase
      .from("trips")
      .update({
        title,
        start_date: start,
        end_date: end,
        currency: String(fd.get("currency") ?? "EUR").toUpperCase(),
        party_size: fd.get("party_size") ? Number(fd.get("party_size")) : null,
        status,
        guide_id: rawGuideId || null,
        notes: String(fd.get("notes") ?? "").trim() || null,
      })
      .eq("id", id);
    if (e) return void toast.error(e.message);
    toast.success("Voyage enregistré");
    setEditingTrip(false);
    refresh();
  };

  return (
    <PageShell
      eyebrow="Conciergerie / Voyage"
      title={trip.title}
      description={[
        trip.reference,
        client?.full_name ??
          (sourceProspect?.name ? `${sourceProspect.name} (demande)` : "Client non renseigné"),
        formatTripRange(trip.start_date, trip.end_date),
        trip.party_size ? `${trip.party_size} pers.` : null,
        countdownLabel(trip, todayRio()),
      ]
        .filter(Boolean)
        .join(" · ")}
      actions={
        <div className="flex gap-2">
          <Link to="/voyages">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Tous les voyages
            </Button>
          </Link>
          <Button variant="outline" onClick={() => setEditingTrip((v) => !v)}>
            {editingTrip ? <X className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}
            {editingTrip ? "Fermer" : "Modifier"}
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-4">
        <Money label="Vente" value={totalSale} currency={trip.currency} />
        <Money
          label="Coûts fournisseurs"
          value={totalCost}
          currency={trip.currency}
          hint={missingCosts ? `${missingCosts} ${missingCosts > 1 ? "prestations" : "prestation"} sans coût saisi` : undefined}
        />
        <Money label="Commissions" value={totalCommission} currency={trip.currency} />
        <Money
          label="Marge"
          value={totalMargin}
          currency={trip.currency}
          highlight
          unknown={missingCosts > 0 && totalMargin === 0}
          hint={missingCosts > 0 ? "Coûts à renseigner" : undefined}
        />
      </div>
      <QuoteImportBanner
        tripId={id}
        clientId={trip.client_id ?? null}
        prospectId={trip.source_prospect_id ?? null}
        linkedQuoteId={trip.quote_id ?? null}
        importedQuoteLineIds={activities
          .map((a) => (a as { quote_line_id?: string | null }).quote_line_id)
          .filter((x): x is string => !!x)}
        onImported={() => {
          refresh();
          qc.invalidateQueries({ queryKey: ["trips"] });
        }}
      />
      {editingTrip && (
        <Card className="mt-6 border-primary/20 bg-primary/5 p-5">
          <form onSubmit={updateTrip} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Titre</Label>
              <Input name="title" defaultValue={trip.title} />
            </div>
            <div className="space-y-2">
              <Label>Début</Label>
              <Input name="start_date" type="date" defaultValue={trip.start_date ?? ""} />
            </div>
            <div className="space-y-2">
              <Label>Fin</Label>
              <Input name="end_date" type="date" defaultValue={trip.end_date ?? ""} />
            </div>
            <div className="space-y-2">
              <Label>Devise</Label>
              <Input name="currency" defaultValue={trip.currency ?? "EUR"} />
            </div>
            <div className="space-y-2">
              <Label>Voyageurs</Label>
              <Input name="party_size" type="number" min="1" defaultValue={trip.party_size ?? ""} />
            </div>
            <div className="space-y-2">
              <Label>Statut</Label>
              <select
                name="status"
                defaultValue={trip.status}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                {TRIP_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Accompagnateur</Label>
              <select
                name="guide_id"
                defaultValue={trip.guide_id ?? ""}
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              >
                <option value="">Aucun</option>
                {guides.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.full_name ?? g.email}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Notes</Label>
              <Textarea name="notes" defaultValue={trip.notes ?? ""} />
            </div>
            <div className="flex justify-end">
              <Button className="btn-primary">
                <Save className="mr-2 h-4 w-4" />
                Enregistrer le voyage
              </Button>
            </div>
          </form>
        </Card>
      )}
      <ReadinessCard {...readiness} onOpen={openTab} />
      <Tabs value={tab} onValueChange={openTab} className="mt-6">
        <TabsList className="max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="infos">
            <Compass className="mr-1.5 h-3.5 w-3.5" />
            Infos
          </TabsTrigger>
          <TabsTrigger value="logistique">
            <Luggage className="mr-1.5 h-3.5 w-3.5" />
            Logistique
          </TabsTrigger>
          <TabsTrigger value="planning">
            <CalendarDays className="mr-1.5 h-3.5 w-3.5" />
            Planning
          </TabsTrigger>
          <TabsTrigger value="synthese">
            <BarChart3 className="mr-1.5 h-3.5 w-3.5" />
            Synthèse
          </TabsTrigger>
          <TabsTrigger value="programme">
            <ClipboardList className="mr-1.5 h-3.5 w-3.5" />
            Programme
          </TabsTrigger>
        </TabsList>
        <TabsContent value="programme" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              <Card className="p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-primary" />
                    <h2 className="font-semibold">Programme opérationnel</h2>
                  </div>
                  <div className="flex gap-1">
                    <Badge variant="outline">{experiences.length} expériences</Badge>
                    <Badge variant="outline">{services.length} services</Badge>
                    <Badge variant="outline">{tickets.length} billets</Badge>
                  </div>
                </div>
                {!activities.length ? (
                  <p className="text-sm text-muted-foreground">
                    Aucune prestation. Ajoute une expérience, un service ou un billet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activities.map((activity) => (
                      <div key={activity.id} className="rounded-lg border p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{activity.title}</p>
                              <Badge variant="outline">{activity.activity_type}</Badge>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {fmt(activity.scheduled_start)}
                              {activity.partner
                                ? ` · ${activity.partner.name}`
                                : " · Prestataire à définir"}
                            </p>
                          </div>
                          <Badge>{activityStatusLabel(activity.status)}</Badge>
                        </div>
                        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-4">
                          <div>
                            <p className="text-muted-foreground">Vente</p>
                            <p className="font-medium">
                              {fmtAmount(activity.sale_price, activity.currency)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Coût</p>
                            <p className="font-medium">
                              {fmtAmount(activity.supplier_cost, activity.currency)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Commission</p>
                            <p className="font-medium">
                              {fmtAmount(activity.commission_amount, activity.currency)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Marge</p>
                            <p className="font-medium">
                              {fmtAmount(activity.margin_amount, activity.currency)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {ACTIVITY_STATUSES.map((s) => (
                            <Button
                              key={s.value}
                              size="sm"
                              variant={activity.status === s.value ? "default" : "outline"}
                              onClick={() => updateActivityStatus(activity.id, s.value)}
                            >
                              {s.label}
                            </Button>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setEditingActivity(
                                editingActivity === activity.id ? null : activity.id,
                              )
                            }
                          >
                            <Pencil className="mr-1.5 h-3.5 w-3.5" />
                            Modifier
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteActivity(activity.id)}
                          >
                            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                            Supprimer
                          </Button>
                        </div>
                        {editingActivity === activity.id && (
                          <div className="mt-4">
                            <TripActivityEditor
                              tripId={id}
                              initial={activity as any}
                              onSaved={() => {
                                setEditingActivity(null);
                                refresh();
                              }}
                              onCancel={() => setEditingActivity(null)}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
              <Card className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-primary" />
                  <h2 className="font-semibold">Ajouter une expérience</h2>
                </div>
                <TripExperiencePicker tripId={id} onAdded={refresh} />
              </Card>
              <Card className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-primary" />
                  <h2 className="font-semibold">Ajouter un service</h2>
                </div>
                <TripServicePicker tripId={id} onAdded={refresh} />
              </Card>
              <Card className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-primary" />
                  <h2 className="font-semibold">Ajouter un billet</h2>
                </div>
                <TripTicketPicker tripId={id} onAdded={refresh} />
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="infos" className="mt-6 space-y-6">
          {canMatchActivities && (
            <Card className="flex flex-wrap items-center justify-between gap-3 border-primary/20 bg-primary/5 p-4">
              <p className="text-sm">
                Des activités ont été demandées mais pas encore associées à ce voyage.
              </p>
              <Button size="sm" onClick={matchActivities} disabled={matchingActivities}>
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {matchingActivities ? "Association…" : "Associer les activités demandées"}
              </Button>
            </Card>
          )}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <Card className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <h2 className="font-semibold">Client & voyageurs</h2>
                </div>
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="font-medium">{client?.full_name ?? "Client non renseigné"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {client?.phone ?? client?.email ?? "Coordonnées à renseigner"}
                    {clientNumber ? ` · Client n°${clientNumber}` : ""}
                  </p>
                </div>
                <div className="mt-4 space-y-3">
                  {travelers.map((traveler) =>
                    editingTraveler === traveler.id ? (
                      <div
                        key={traveler.id}
                        className="space-y-2 rounded-lg border border-primary/30 p-3"
                      >
                        <Input
                          placeholder="Nom"
                          value={travelerDraft.full_name}
                          onChange={(e) =>
                            setTravelerDraft({ ...travelerDraft, full_name: e.target.value })
                          }
                        />
                        <Input
                          placeholder="Rôle"
                          value={travelerDraft.role}
                          onChange={(e) =>
                            setTravelerDraft({ ...travelerDraft, role: e.target.value })
                          }
                        />
                        <Input
                          placeholder="Téléphone"
                          value={travelerDraft.phone}
                          onChange={(e) =>
                            setTravelerDraft({ ...travelerDraft, phone: e.target.value })
                          }
                        />
                        <Input
                          placeholder="E-mail"
                          type="email"
                          value={travelerDraft.email}
                          onChange={(e) =>
                            setTravelerDraft({ ...travelerDraft, email: e.target.value })
                          }
                        />
                        <Textarea
                          placeholder="Notes"
                          value={travelerDraft.notes}
                          onChange={(e) =>
                            setTravelerDraft({ ...travelerDraft, notes: e.target.value })
                          }
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => saveTraveler(traveler.id)}>
                            <Save className="mr-1.5 h-3.5 w-3.5" />
                            Enregistrer
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingTraveler(null)}
                          >
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div key={traveler.id} className="rounded-lg border p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium">{traveler.full_name}</p>
                            <p className="text-xs text-muted-foreground">
                              {traveler.role}
                              {traveler.phone ? ` · ${traveler.phone}` : ""}
                              {traveler.email ? ` · ${traveler.email}` : ""}
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              aria-label="Modifier ce voyageur"
                              title="Modifier"
                              onClick={() => startEditTraveler(traveler)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              aria-label="Retirer ce voyageur"
                              title="Retirer"
                              onClick={() => deleteTraveler(traveler.id, traveler.full_name)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                        {traveler.notes && (
                          <p className="mt-2 text-xs text-muted-foreground">{traveler.notes}</p>
                        )}
                      </div>
                    ),
                  )}
                </div>
                <div className="mt-5 space-y-3 border-t pt-4">
                  <Label>Ajouter un voyageur</Label>
                  <Input
                    placeholder="Nom"
                    value={travelerName}
                    onChange={(e) => setTravelerName(e.target.value)}
                  />
                  <Input
                    placeholder="Rôle"
                    value={travelerRole}
                    onChange={(e) => setTravelerRole(e.target.value)}
                  />
                  <Input
                    placeholder="Téléphone"
                    value={travelerPhone}
                    onChange={(e) => setTravelerPhone(e.target.value)}
                  />
                  <Textarea
                    placeholder="Notes"
                    value={travelerNotes}
                    onChange={(e) => setTravelerNotes(e.target.value)}
                  />
                  <Button onClick={addTraveler}>
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter
                  </Button>
                </div>
              </Card>
              <Card className="p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-primary" />
                  <h2 className="font-semibold">État du voyage</h2>
                </div>
                <p className="text-sm">
                  Statut : <Badge className="ml-1">
                    {displayTripStatus(trip.status, trip.start_date, trip.end_date, todayRio())}
                  </Badge>
                </p>
                <p className="mt-3 text-sm">
                  Accompagnateur :{" "}
                  <span className={guide ? "font-medium" : "text-muted-foreground"}>
                    {guide ? (guide.full_name ?? guide.email) : "Non assigné"}
                  </span>
                </p>
                <p className="mt-3 text-sm">
                  Devis d'origine :{" "}
                  {sourceQuote ? (
                    <Link
                      to="/devis/$id"
                      params={{ id: sourceQuote.id }}
                      className="text-primary hover:underline"
                    >
                      {sourceQuote.number ?? sourceQuote.reference} ·{" "}
                      {quoteStatusLabel(sourceQuote.status)}
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">aucun (voyage créé à la main)</span>
                  )}
                </p>
                {trip.status !== "cancelled" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-4 text-destructive hover:text-destructive"
                    onClick={() => setConfirmCancel(true)}
                  >
                    <X className="mr-1.5 h-3.5 w-3.5" />
                    Annuler le voyage
                  </Button>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Le voyage est la couche opérationnelle : client, voyageurs, prestations,
                  prestataires, coûts, commissions et marge.
                </p>
              </Card>
              <PaymentsBlock
                tripId={id}
                quoteId={trip.quote_id}
                clientId={trip.client_id}
                currency={sourceQuote?.currency ?? trip.currency ?? "EUR"}
                total={
                  sourceQuote
                    ? Number(sourceQuote.total_amount ?? 0)
                    : Number(trip.quoted_amount) || totalSale
                }
                totalLabel={sourceQuote ? "Total du devis" : "Prix du voyage"}
                invalidateKeys={[["trip", id], ["trips"]]}
              />
              <Card className="border-primary/10 bg-primary/5 p-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <p className="font-medium">Workflow JEITINHO</p>
                </div>
                <ol className="mt-3 space-y-2 text-xs text-muted-foreground">
                  <li>1. Lead → prospect → client</li>
                  <li>2. Devis → accepté</li>
                  <li>3. Créer le voyage</li>
                  <li>4. Ajouter expérience + prestataire</li>
                  <li>5. Ajouter services / billets</li>
                  <li>6. Planifier → informer → réaliser</li>
                </ol>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="logistique" className="mt-6">
          <TripLogisticsTab tripId={id} />
        </TabsContent>

        <TabsContent value="planning" className="mt-6">
          <TripPlanningTab
            tripId={id}
            startDate={trip.start_date}
            endDate={trip.end_date}
            partySize={trip.party_size}
            currency={trip.currency ?? "EUR"}
            activities={activities as unknown as PlanningActivity[]}
          />
        </TabsContent>

        <TabsContent value="synthese" className="mt-6">
          <TripSummaryTab
            tripId={id}
            quoteId={trip.quote_id}
            clientName={client?.full_name ?? trip.title}
            startDate={trip.start_date}
            endDate={trip.end_date}
            partySize={trip.party_size}
            currency={trip.currency ?? "EUR"}
            guideName={guide ? (guide.full_name ?? guide.email) : null}
            depositPct={sourceQuote?.deposit_pct ?? 50}
            activities={activities as unknown as PlanningActivity[]}
          />
        </TabsContent>
      </Tabs>
      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Annuler ce voyage ?</AlertDialogTitle>
            <AlertDialogDescription>
              Le voyage passe au statut « Annulé ». Les prestations et paiements restent visibles ;
              pensez à prévenir les prestataires et à enregistrer un éventuel remboursement.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Retour</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={cancelTrip}
            >
              Annuler le voyage
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageShell>
  );
}
