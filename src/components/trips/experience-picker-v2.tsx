/* eslint-disable @typescript-eslint/no-explicit-any -- typage historique (lignes Supabase lues en any) */
import { fromRioInput } from "@/lib/rio-time";
import { placementFromScheduledStart } from "@/lib/trips/schedule-sync";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
function commissionAmount(sale: number, supplier: number, pct: number, basis: string) {
  const rate = Math.max(0, pct) / 100;
  if (!rate) return 0;
  if (basis === "supplier_net") return supplier * rate;
  if (basis === "gross_margin") return Math.max(0, sale - supplier) * rate;
  return sale * rate;
}
export function TripExperiencePicker({
  tripId,
  onAdded,
}: {
  tripId: string;
  onAdded?: () => void;
}) {
  const [experienceId, setExperienceId] = useState("");
  const [partnerId, setPartnerId] = useState("");
  const [scheduledStart, setScheduledStart] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [supplierCost, setSupplierCost] = useState("");
  const [quantity, setQuantity] = useState("1");
  const { data: experiences = [] } = useQuery({
    queryKey: ["trip-picker-experiences"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("experiences")
        .select(
          "id,title,price_from,currency,supplier_cost,supplier_net,commission_pct,commission_basis,partner_id",
        )
        .eq("is_published", true)
        .order("title");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const { data: partners = [] } = useQuery({
    queryKey: ["trip-picker-partners"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("partners")
        .select("id,name")
        .eq("is_active", true)
        .order("name");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const selected = (experiences as any[]).find((e) => e.id === experienceId);
  const qty = Math.max(1, Number(quantity) || 1);
  const saleUnit = Number(salePrice) || 0;
  const supplierUnit = Number(supplierCost) || 0;
  const pct = Number(selected?.commission_pct) || 0;
  const basis = selected?.commission_basis ?? "sale_price";
  const commission = useMemo(
    () => commissionAmount(saleUnit * qty, supplierUnit * qty, pct, basis),
    [saleUnit, supplierUnit, qty, pct, basis],
  );
  const margin = saleUnit * qty - supplierUnit * qty - commission;
  const chooseExperience = (id: string) => {
    setExperienceId(id);
    const e = (experiences as any[]).find((x) => x.id === id);
    if (!e) return;
    setSalePrice(e.price_from != null ? String(e.price_from) : "");
    setSupplierCost(
      e.supplier_cost != null
        ? String(e.supplier_cost)
        : e.supplier_net != null
          ? String(e.supplier_net)
          : "",
    );
    if (!partnerId && e.partner_id) setPartnerId(e.partner_id);
  };
  const add = async () => {
    if (!selected) return toast.error("Choisis une expérience.");
    if (saleUnit <= 0) return toast.error("Renseigne le prix vendu.");
    if (supplierUnit < 0) return toast.error("Renseigne le coût fournisseur.");
    const saleTotal = saleUnit * qty;
    const supplierTotal = supplierUnit * qty;
    const scheduledStartIso = fromRioInput(scheduledStart);
    const placement = placementFromScheduledStart(scheduledStartIso);
    const { error } = await supabase.from("trip_activities").insert({
      trip_id: tripId,
      experience_id: selected.id,
      partner_id: partnerId || selected.partner_id || null,
      title: selected.title,
      activity_type: "experience",
      status: "to_plan",
      scheduled_start: scheduledStartIso,
      // Dating it here also places it on the Planning grid straight away,
      // instead of leaving it "à placer" until the same date is re-entered there.
      ...(placement ? { day: placement.day, slot: placement.slot } : {}),
      quantity: qty,
      sale_price: saleTotal,
      supplier_cost: supplierTotal,
      commission_amount: commission,
      margin_amount: margin,
      currency: selected.currency ?? "EUR",
      metadata: {
        commission_pct: pct,
        commission_basis: basis,
        source: "trip-experience-picker",
      },
    });
    if (error) return toast.error(error.message);
    toast.success("Prestation ajoutée au voyage");
    setExperienceId("");
    setPartnerId("");
    setScheduledStart("");
    setSalePrice("");
    setSupplierCost("");
    setQuantity("1");
    onAdded?.();
  };
  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label>Expérience</Label>
          <Select value={experienceId} onValueChange={chooseExperience}>
            <SelectTrigger>
              <SelectValue placeholder="Choisir une expérience" />
            </SelectTrigger>
            <SelectContent>
              {(experiences as any[]).map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.title}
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
              <SelectValue placeholder="Choisir un prestataire" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Aucun</SelectItem>
              {(partners as any[]).map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Date / heure</Label>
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
          <Label>Prix vendu / unité</Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={salePrice}
            onChange={(e) => setSalePrice(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Coût fournisseur / unité</Label>
          <Input
            type="number"
            min="0"
            step="0.01"
            value={supplierCost}
            onChange={(e) => setSupplierCost(e.target.value)}
          />
        </div>
      </div>
      {selected && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">Commission {pct}%</Badge>
          <Badge variant="outline">Base : {basis}</Badge>
          <span>
            Commission : {commission.toFixed(2)} {selected.currency ?? "EUR"}
          </span>
          <span>
            • Marge : {margin.toFixed(2)} {selected.currency ?? "EUR"}
          </span>
        </div>
      )}
      <Button onClick={add}>Ajouter la prestation</Button>
    </div>
  );
}
