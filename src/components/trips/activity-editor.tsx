/* eslint-disable @typescript-eslint/no-explicit-any -- typage historique (lignes Supabase lues en any) */
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { ACTIVITY_STATUSES } from "@/lib/trips/status";
import { fromRioInput, toRioInput } from "@/lib/rio-time";
import { placementFromScheduledStart } from "@/lib/trips/schedule-sync";
type Activity = {
  id?: string;
  title: string;
  activity_type: string;
  partner_id?: string | null;
  scheduled_start?: string | null;
  day?: string | null;
  slot?: string | null;
  quantity: number;
  sale_price: number;
  supplier_cost: number;
  commission_amount: number;
  margin_amount: number;
  currency: string;
  status: string;
  metadata?: Record<string, unknown> | null;
};
export function TripActivityEditor({
  tripId,
  initial,
  onSaved,
  onCancel,
}: {
  tripId: string;
  initial?: Partial<Activity>;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [type, setType] = useState(initial?.activity_type ?? "experience");
  const [partnerId, setPartnerId] = useState(initial?.partner_id ?? "");
  const [scheduledStart, setScheduledStart] = useState(toRioInput(initial?.scheduled_start));
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? 1));
  const [sale, setSale] = useState(String(initial?.sale_price ?? 0));
  const [cost, setCost] = useState(String(initial?.supplier_cost ?? 0));
  const [commissionPct, setCommissionPct] = useState(
    String(Number(initial?.metadata?.commission_pct ?? 0)),
  );
  const [basis, setBasis] = useState(String(initial?.metadata?.commission_basis ?? "sale_price"));
  const [status, setStatus] = useState(initial?.status ?? "to_plan");
  const [currency, setCurrency] = useState(initial?.currency ?? "EUR");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setTitle(initial?.title ?? "");
    setType(initial?.activity_type ?? "experience");
    setPartnerId(initial?.partner_id ?? "");
    setScheduledStart(toRioInput(initial?.scheduled_start));
    setQuantity(String(initial?.quantity ?? 1));
    setSale(String(initial?.sale_price ?? 0));
    setCost(String(initial?.supplier_cost ?? 0));
    setCommissionPct(String(Number(initial?.metadata?.commission_pct ?? 0)));
    setBasis(String(initial?.metadata?.commission_basis ?? "sale_price"));
    setStatus(initial?.status ?? "to_plan");
    setCurrency(initial?.currency ?? "EUR");
  }, [initial]);
  const { data: partners = [] } = useQuery({
    queryKey: ["trip-activity-partners"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partners")
        .select("id,name")
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
  const qty = Math.max(1, Number(quantity) || 1);
  const saleTotal = Math.max(0, Number(sale) || 0) * qty;
  const costTotal = Math.max(0, Number(cost) || 0) * qty;
  const pct = Math.max(0, Number(commissionPct) || 0) / 100;
  const commission =
    basis === "supplier_net"
      ? costTotal * pct
      : basis === "gross_margin"
        ? Math.max(0, saleTotal - costTotal) * pct
        : saleTotal * pct;
  const margin = saleTotal - costTotal - commission;
  const save = async () => {
    if (!title.trim()) return toast.error("Le titre est obligatoire.");
    setSaving(true);
    try {
      const scheduledStartIso = fromRioInput(scheduledStart);
      // Already placed on the Planning grid (day/slot set) → leave that placement alone,
      // a price/status edit here shouldn't silently move or collapse it. Not yet placed →
      // derive a day/slot from the date so it doesn't sit in "à placer" until someone
      // re-enters the same date a second time on the Planning tab.
      const autoPlacement =
        !initial?.day && !initial?.slot ? placementFromScheduledStart(scheduledStartIso) : null;
      const payload = {
        trip_id: tripId,
        title: title.trim(),
        activity_type: type,
        status,
        partner_id: partnerId || null,
        scheduled_start: scheduledStartIso,
        ...(autoPlacement ? { day: autoPlacement.day, slot: autoPlacement.slot } : {}),
        quantity: qty,
        sale_price: saleTotal,
        supplier_cost: costTotal,
        commission_amount: commission,
        margin_amount: margin,
        currency: currency.toUpperCase(),
        metadata: {
          ...(initial?.metadata ?? {}),
          commission_pct: Number(commissionPct) || 0,
          commission_basis: basis,
        },
      };
      const result = initial?.id
        ? await (supabase as any).from("trip_activities").update(payload).eq("id", initial.id)
        : await (supabase as any).from("trip_activities").insert(payload);
      if (result.error) throw result.error;
      toast.success(initial?.id ? "Prestation modifiée" : "Prestation ajoutée");
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Impossible d'enregistrer la prestation");
    } finally {
      setSaving(false);
    }
  };
  return (
    <Card className="space-y-4 border-primary/20 bg-primary/5 p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label>Libellé</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Type</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="experience">Expérience</SelectItem>
              <SelectItem value="service">Service</SelectItem>
              <SelectItem value="ticket">Billet</SelectItem>
              <SelectItem value="quote_line">Ligne de devis</SelectItem>
              <SelectItem value="transport">Transport</SelectItem>
              <SelectItem value="hotel">Hôtel</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Statut</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACTIVITY_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Prestataire</Label>
          <Select
            value={partnerId || "none"}
            onValueChange={(x) => setPartnerId(x === "none" ? "" : x)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Aucun" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Aucun</SelectItem>
              {partners.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Date / heure (heure de Rio)</Label>
          <Input
            type="datetime-local"
            value={scheduledStart}
            onChange={(e) => setScheduledStart(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Quantité</Label>
          <Input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Devise</Label>
          <Input value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} />
        </div>
        <div className="space-y-2">
          <Label>Prix vendu / unité</Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={sale}
            onChange={(e) => setSale(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Coût fournisseur / unité</Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Commission (%)</Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={commissionPct}
            onChange={(e) => setCommissionPct(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Base commission</Label>
          <Select value={basis} onValueChange={setBasis}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sale_price">Prix de vente</SelectItem>
              <SelectItem value="supplier_net">Net fournisseur</SelectItem>
              <SelectItem value="gross_margin">Marge brute</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div>
          <p className="text-muted-foreground">Vente</p>
          <p className="font-semibold">
            {saleTotal.toFixed(2)} {currency}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Commission</p>
          <p className="font-semibold">
            {commission.toFixed(2)} {currency}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Marge</p>
          <p className={margin < 0 ? "font-semibold text-destructive" : "font-semibold"}>
            {margin.toFixed(2)} {currency}
          </p>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="button" className="btn-primary" onClick={save} disabled={saving}>
          {saving ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </Card>
  );
}
