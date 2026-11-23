/* eslint-disable @typescript-eslint/no-explicit-any -- typage historique (lignes Supabase lues en any) */
import { fromRioInput } from "@/lib/rio-time";
import { placementFromScheduledStart } from "@/lib/trips/schedule-sync";
import { useState } from "react";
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
import { toast } from "sonner";
export function TripServicePicker({ tripId, onAdded }: { tripId: string; onAdded?: () => void }) {
  const [serviceId, setServiceId] = useState("");
  const [partnerId, setPartnerId] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [supplierCost, setSupplierCost] = useState("");
  const [scheduledStart, setScheduledStart] = useState("");
  const [quantity, setQuantity] = useState("1");
  const { data: services = [] } = useQuery({
    queryKey: ["trip-picker-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select(
          "id,title,price_from,currency,supplier_cost,supplier_net,fixed_cost,commission_pct,commission_basis,partner_id",
        )
        .eq("is_published", true)
        .order("title");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const { data: partners = [] } = useQuery({
    queryKey: ["trip-picker-service-partners"],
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
  const choose = (id: string) => {
    setServiceId(id);
    const s = (services as any[]).find((x) => x.id === id);
    if (!s) return;
    setSalePrice(s.price_from != null ? String(s.price_from) : "");
    setSupplierCost(
      s.supplier_cost != null
        ? String(s.supplier_cost)
        : s.supplier_net != null
          ? String(s.supplier_net)
          : "",
    );
    if (!partnerId && s.partner_id) setPartnerId(s.partner_id);
  };
  const add = async () => {
    const s = (services as any[]).find((x) => x.id === serviceId);
    if (!s) return toast.error("Choisis un service.");
    const qty = Math.max(1, Number(quantity) || 1);
    const sale = Number(salePrice) || 0;
    const cost = (Number(supplierCost) || 0) + Number(s.fixed_cost ?? 0);
    if (sale <= 0) return toast.error("Renseigne le prix vendu.");
    const saleTotal = sale * qty;
    const costTotal = cost * qty;
    const pct = Math.max(0, Number(s.commission_pct ?? 0)) / 100;
    const commission =
      s.commission_basis === "supplier_net"
        ? costTotal * pct
        : s.commission_basis === "gross_margin"
          ? Math.max(0, saleTotal - costTotal) * pct
          : saleTotal * pct;
    const scheduledStartIso = fromRioInput(scheduledStart);
    const placement = placementFromScheduledStart(scheduledStartIso);
    const { error } = await supabase.from("trip_activities").insert({
      trip_id: tripId,
      title: s.title,
      activity_type: "service",
      service_id: s.id,
      status: "to_plan",
      partner_id: partnerId || s.partner_id || null,
      scheduled_start: scheduledStartIso,
      ...(placement ? { day: placement.day, slot: placement.slot } : {}),
      quantity: qty,
      sale_price: saleTotal,
      supplier_cost: costTotal,
      commission_amount: commission,
      margin_amount: saleTotal - costTotal - commission,
      currency: s.currency ?? "EUR",
      metadata: {
        service_id: s.id,
        commission_pct: Number(s.commission_pct ?? 0),
        commission_basis: s.commission_basis ?? "sale_price",
        source: "trip-service-picker",
      },
    });
    if (error) return toast.error(error.message);
    toast.success("Service ajouté au voyage");
    setServiceId("");
    setPartnerId("");
    setSalePrice("");
    setSupplierCost("");
    setScheduledStart("");
    setQuantity("1");
    onAdded?.();
  };
  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label>Service</Label>
          <Select value={serviceId} onValueChange={choose}>
            <SelectTrigger>
              <SelectValue placeholder="Choisir un service" />
            </SelectTrigger>
            <SelectContent>
              {(services as any[]).map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.title}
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
      <Button onClick={add}>Ajouter le service</Button>
    </div>
  );
}
