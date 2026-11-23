/* eslint-disable @typescript-eslint/no-explicit-any -- typage historique (lignes Supabase lues en any) */
import { fromRioInput } from "@/lib/rio-time";
import { placementFromScheduledStart } from "@/lib/trips/schedule-sync";
import { useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
export function TripTicketPicker({ tripId, onAdded }: { tripId: string; onAdded?: () => void }) {
  const [ticketId, setTicketId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [sale, setSale] = useState("");
  const [cost, setCost] = useState("");
  const [scheduled, setScheduled] = useState("");
  const [partnerId, setPartnerId] = useState("");
  const { data: tickets = [] } = useQuery({
    queryKey: ["trip-picker-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ticket_offers")
        .select(
          "id,title,event_date,venue,public_price,supplier_net,supplier_cost,fixed_cost,commission_pct,commission_basis,currency",
        )
        .eq("is_published", true)
        .order("event_date")
        .order("title");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const { data: partners = [] } = useQuery({
    queryKey: ["trip-picker-ticket-partners"],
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
  const selected = (tickets as any[]).find((x) => x.id === ticketId);
  const choose = (id: string) => {
    setTicketId(id);
    const t = (tickets as any[]).find((x) => x.id === id);
    if (!t) return;
    setSale(t.public_price != null ? String(t.public_price) : "");
    setCost(
      t.supplier_cost != null
        ? String(t.supplier_cost)
        : t.supplier_net != null
          ? String(t.supplier_net)
          : "",
    );
  };
  const qty = Math.max(1, Number(quantity) || 1);
  const saleTotal = (Number(sale) || 0) * qty;
  const costTotal = ((Number(cost) || 0) + Number(selected?.fixed_cost ?? 0)) * qty;
  const pct = Math.max(0, Number(selected?.commission_pct) || 0) / 100;
  const commission =
    selected?.commission_basis === "supplier_net"
      ? costTotal * pct
      : selected?.commission_basis === "gross_margin"
        ? Math.max(0, saleTotal - costTotal) * pct
        : saleTotal * pct;
  const margin = saleTotal - costTotal - commission;
  const add = async () => {
    if (!selected) return toast.error("Choisis un billet.");
    if (saleTotal <= 0) return toast.error("Renseigne le prix de vente.");
    const scheduledStartIso = fromRioInput(scheduled);
    const placement = placementFromScheduledStart(scheduledStartIso);
    const { error } = await supabase.from("trip_activities").insert({
      trip_id: tripId,
      title: selected.title,
      activity_type: "ticket",
      ticket_offer_id: selected.id,
      status: "to_plan",
      partner_id: partnerId || null,
      scheduled_start: scheduledStartIso,
      ...(placement ? { day: placement.day, slot: placement.slot } : {}),
      quantity: qty,
      sale_price: saleTotal,
      supplier_cost: costTotal,
      commission_amount: commission,
      margin_amount: margin,
      currency: selected.currency ?? "BRL",
      metadata: {
        ticket_offer_id: selected.id,
        commission_pct: Number(selected.commission_pct ?? 0),
        commission_basis: selected.commission_basis ?? "sale_price",
        source: "trip-ticket-picker",
      },
    });
    if (error) return toast.error(error.message);
    toast.success("Billet ajouté au voyage");
    setTicketId("");
    setPartnerId("");
    setSale("");
    setCost("");
    setScheduled("");
    setQuantity("1");
    onAdded?.();
  };
  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label>Offre billetterie</Label>
          <Select value={ticketId} onValueChange={choose}>
            <SelectTrigger>
              <SelectValue placeholder="Choisir une offre" />
            </SelectTrigger>
            <SelectContent>
              {(tickets as any[]).map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.title}
                  {t.event_date ? ` · ${t.event_date}` : ""}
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
            value={scheduled}
            onChange={(e) => setScheduled(e.target.value)}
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
      </div>
      {selected && (
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">{selected.venue ?? "Lieu à confirmer"}</Badge>
          <Badge variant="outline">Commission {selected.commission_pct ?? 0}%</Badge>
          <span>
            Marge : {margin.toFixed(2)} {selected.currency ?? "BRL"}
          </span>
        </div>
      )}
      <Button onClick={add}>Ajouter le billet</Button>
    </div>
  );
}
