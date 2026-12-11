import { useEffect, useState } from "react";
import { z } from "zod";
import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatTripRange } from "@/lib/trips/list-rules";
import { PaymentsTracker } from "@/components/quotes/payments-tracker";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/page-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, FileText, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { QUOTE_STATUSES, formatMoney, quoteStatusLabel } from "@/lib/quotes/status";
import { isQuoteToChase } from "@/lib/ops/cockpit-rules";
import { LoadingRows } from "@/components/loading-rows";

/** ?statut=relance (depuis le cockpit) : devis envoyés à relancer ; sinon un statut de devis. */
const searchSchema = z.object({ statut: z.string().optional().catch(undefined) });
export const Route = createFileRoute("/_authenticated/devis")({
  validateSearch: searchSchema,
  component: Layout,
  head: () => ({ meta: [{ title: "Devis — JEITINHO" }] }),
});
function Layout() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  if (path.replace(/\/$/, "") !== "/devis") return <Outlet />;
  return <QuotesList />;
}
function QuotesList() {
  const { statut } = Route.useSearch();
  const [filter, setFilter] = useState(statut ?? "all");
  useEffect(() => {
    if (statut) setFilter(statut);
  }, [statut]);
  const { data, isLoading, error } = useQuery({
    queryKey: ["quotes"],
    queryFn: async () => {
      const { data: quotes, error: quotesError } = await supabase
        .from("quotes")
        .select(
          "id,number,reference,title,status,total_amount,currency,period_start,period_end,party_size,client_id,sent_at,updated_at,next_action_at,followup_paused,followup_anchor_at",
        )
        .order("created_at", { ascending: false });
      if (quotesError) throw new Error(quotesError.message);
      const rows = (quotes ?? []) as Array<any>;
      const ids = [
        ...new Set(rows.map((q) => q.client_id).filter((id): id is string => id !== null)),
      ];
      const { data: clients, error: clientError } = ids.length
        ? await supabase.from("clients").select("id,full_name").in("id", ids)
        : { data: [], error: null };
      if (clientError) throw new Error(clientError.message);
      const names = new Map((clients ?? ([] as Array<any>)).map((c) => [c.id, c.full_name]));
      return rows.map((q) => ({
        ...q,
        client_name: q.client_id ? (names.get(q.client_id) ?? null) : null,
      }));
    },
  });
  const rows = (data ?? []).filter(
    (q: any) =>
      filter === "all" || (filter === "relance" ? isQuoteToChase(q) : q.status === filter),
  );
  return (
    <PageShell
      eyebrow="Facturation"
      title="Devis"
      description="Rédigez, exportez et suivez vos devis. Un devis accepté devient le point de départ d'un voyage opérationnel et peut être converti en facture."
      actions={
        <div className="flex gap-2">
          <span className="rounded-md border border-primary bg-primary px-3 py-2 text-xs text-primary-foreground">
            Devis
          </span>
          <Link to="/devis/factures">
            <button className="rounded-md border border-border/60 px-3 py-2 text-xs text-muted-foreground hover:text-foreground">
              Factures
            </button>
          </Link>
          <Link to="/devis/new">
            <Button className="btn-primary">
              <Plus className="mr-2 h-3.5 w-3.5" />
              Nouveau devis
            </Button>
          </Link>
        </div>
      }
    >
      <PaymentsTracker />
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { value: "all", label: "Tous" },
          ...QUOTE_STATUSES,
          { value: "relance", label: "Envoyés à relancer" },
        ].map((s) => (
          <button
            key={s.value}
            onClick={() => setFilter(s.value)}
            className={`rounded-full border px-3 py-1.5 text-xs ${filter === s.value ? "border-primary bg-primary text-primary-foreground" : "border-border/60 text-muted-foreground"}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      {isLoading ? (
        <LoadingRows />
      ) : error ? (
        <Card className="border-destructive/40 p-8">
          <h2 className="font-semibold">Impossible de charger les devis</h2>
          <p className="mt-2 text-sm text-muted-foreground">{(error as Error).message}</p>
        </Card>
      ) : !rows.length ? (
        <Card className="border-dashed p-16 text-center">
          <FileText className="mx-auto mb-4 h-8 w-8 text-primary" />
          <h2 className="text-xl font-display font-medium">Aucun devis</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Créez votre premier devis pour un client.
          </p>
          <Link to="/devis/new" className="mt-6 inline-block">
            <Button className="btn-primary">Créer un devis</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-2">
          {rows.map((q: any) => (
            <Card
              key={q.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <Link to="/devis/$id" params={{ id: q.id }} className="min-w-0 sm:flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span className="tracked whitespace-nowrap text-xs text-muted-foreground">
                    {q.number ?? q.reference}
                  </span>
                  <span className="pill">{quoteStatusLabel(q.status)}</span>
                </div>
                <h3 className="truncate text-base">{q.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {q.client_name ?? "Client non renseigné"}
                  {q.party_size ? ` · ${q.party_size} pers.` : ""}
                  {q.period_start ? ` · ${formatTripRange(q.period_start, q.period_end)}` : ""}
                </p>
              </Link>
              <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3 sm:justify-end sm:border-0 sm:pt-0">
                <span className="text-lg">
                  {formatMoney(Number(q.total_amount ?? 0), q.currency)}
                </span>
                {q.status === "accepted" && <ConvertInlineButton quoteId={q.id} />}
                {(q.status === "sent" || q.status === "draft") && (
                  <Link to="/voyages/new" search={{ quote: q.id }}>
                    <Button
                      size="sm"
                      variant="outline"
                      title="Créer le voyage prérempli avec ce devis (dates, voyageurs, prestations)"
                    >
                      <ArrowRight className="mr-1 h-3.5 w-3.5" />
                      Préparer le voyage
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}
function ConvertInlineButton({ quoteId }: { quoteId: string }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const convert = async () => {
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc("convert_accepted_quote_to_trip", {
        p_quote_id: quoteId,
      });
      if (error) throw new Error(error.message);
      if (!data) throw new Error("La conversion n'a pas retourné de voyage.");
      toast.success("Voyage créé à partir du devis.");
      await qc.invalidateQueries({ queryKey: ["quotes"] });
      navigate({ to: "/voyages/$id", params: { id: data } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Impossible de créer le voyage.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      size="sm"
      className="btn-primary"
      onClick={(e) => {
        e.preventDefault();
        convert();
      }}
      disabled={busy}
    >
      {busy ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <ArrowRight className="mr-1 h-3.5 w-3.5" />
      )}
      Créer le voyage
    </Button>
  );
}
