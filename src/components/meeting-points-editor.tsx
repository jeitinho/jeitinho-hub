import { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2, MapPin, Plus, Search, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Points de prise en charge d'une expérience (experiences.meeting_points).
// jeitinho.fr les lit pour l'email de confirmation envoyé au client après
// paiement (Stripe, espèces, virement) : il choisit le point dont la zone
// correspond au quartier de prise en charge choisi par le client, sinon le
// point « par défaut ».

export type MeetingPoint = {
  zone: string | null;
  label: string;
  address: string;
  lat: number | null;
  lng: number | null;
  maps_url: string;
  notes: string;
};

// Mêmes quartiers que le sélecteur de prise en charge du site (PICKUP_LOCATIONS).
export const PICKUP_ZONES = ["Copacabana", "Ipanema", "Leblon", "Botafogo", "Flamengo", "Lapa", "Santa Teresa", "Barra da Tijuca"] as const;
const DEFAULT_ZONE = "__default";

export function mapsUrl(lat: number | null, lng: number | null, address: string) {
  if (lat != null && lng != null) return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  return address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}` : "";
}

export function toMeetingPoints(value: unknown): MeetingPoint[] {
  if (!Array.isArray(value)) return [];
  return value.map((p: any) => ({
    zone: typeof p?.zone === "string" && p.zone ? p.zone : null,
    label: String(p?.label ?? ""),
    address: String(p?.address ?? ""),
    lat: typeof p?.lat === "number" ? p.lat : null,
    lng: typeof p?.lng === "number" ? p.lng : null,
    maps_url: String(p?.maps_url ?? ""),
    notes: String(p?.notes ?? ""),
  }));
}

type Hit = { label: string; address: string; lat: number; lng: number };

// Photon (OpenStreetMap) : gratuit, sans clé, centré sur Rio.
async function searchPlaces(q: string, signal: AbortSignal): Promise<Hit[]> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=-22.95&lon=-43.2&limit=6&lang=fr`;
  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const json = await res.json();
  return (json.features ?? []).map((f: any) => {
    const p = f.properties ?? {};
    const street = [p.street, p.housenumber].filter(Boolean).join(", ");
    const parts = [p.name !== p.street ? p.name : null, street || null, p.district ?? p.locality ?? null, p.city ?? null, p.state ?? null].filter(Boolean);
    const [lng, lat] = f.geometry?.coordinates ?? [];
    return { label: p.name ?? street ?? parts[0] ?? q, address: [...new Set(parts)].join(" · "), lat, lng } as Hit;
  }).filter((h: Hit) => Number.isFinite(h.lat) && Number.isFinite(h.lng));
}

function AddressSearch({ onPick }: { onPick: (h: Hit) => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [busy, setBusy] = useState(false);
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => {
    if (q.trim().length < 3) { setHits([]); return; }
    const t = setTimeout(async () => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      setBusy(true);
      try { setHits(await searchPlaces(q.trim(), c.signal)); } catch { /* requête annulée */ } finally { setBusy(false); }
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input className="pl-9" placeholder="Chercher l'adresse (ex. Posto 5 Copacabana, Praça Mauá…)" value={q} onChange={(e) => setQ(e.target.value)} />
      {busy && <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />}
      {hits.length > 0 && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-md border bg-popover shadow-md">
          {hits.map((h, i) => (
            <button key={i} type="button" className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
              onClick={() => { onPick(h); setQ(""); setHits([]); }}>
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span><span className="font-medium">{h.label}</span><span className="block text-xs text-muted-foreground">{h.address}</span></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MeetingPointsEditor({ value, onChange }: { value: MeetingPoint[]; onChange: (v: MeetingPoint[]) => void }) {
  const update = (i: number, patch: Partial<MeetingPoint>) =>
    onChange(value.map((p, j) => {
      if (j !== i) return p;
      const next = { ...p, ...patch };
      return { ...next, maps_url: mapsUrl(next.lat, next.lng, next.address) };
    }));
  const add = () => onChange([...value, { zone: value.length === 0 ? null : PICKUP_ZONES.find((z) => !value.some((p) => p.zone === z)) ?? null, label: "", address: "", lat: null, lng: null, maps_url: "", notes: "" }]);
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i));

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Envoyés au client dans l'email de confirmation, avec l'heure et le lien Google Maps. Un point par quartier de prise en charge proposé sur le site ;
        le point « Par défaut » sert quand le client n'a pas choisi de quartier ou pour un rendez-vous sur place.
      </p>
      {value.map((p, i) => (
        <div key={i} className="space-y-3 rounded-lg border p-4">
          <div className="grid gap-3 sm:grid-cols-[180px_1fr_auto]">
            <div className="space-y-1.5">
              <Label className="text-xs">Quartier du client</Label>
              <Select value={p.zone ?? DEFAULT_ZONE} onValueChange={(z) => update(i, { zone: z === DEFAULT_ZONE ? null : z })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value={DEFAULT_ZONE}>Par défaut / sur place</SelectItem>
                  {PICKUP_ZONES.map((z) => <SelectItem key={z} value={z}>{z}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Nom du point</Label>
              <Input placeholder="ex. Devant l'hôtel Copacabana Palace" value={p.label} onChange={(e) => update(i, { label: e.target.value })} />
            </div>
            <Button type="button" variant="ghost" size="icon" className="self-end text-destructive" onClick={() => remove(i)} aria-label="Supprimer le point">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <AddressSearch onPick={(h) => update(i, { label: p.label || h.label, address: h.address, lat: h.lat, lng: h.lng })} />
          <div className="space-y-1.5">
            <Label className="text-xs">Adresse (modifiable)</Label>
            <Input value={p.address} onChange={(e) => update(i, { address: e.target.value, lat: null, lng: null })} placeholder="Avenida Atlântica, 1702 · Copacabana · Rio de Janeiro" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Précision pour le client (optionnel)</Label>
            <Input value={p.notes} onChange={(e) => update(i, { notes: e.target.value })} placeholder="ex. Le guide porte un t-shirt JEITINHO, arrivez 10 min avant" />
          </div>
          {p.maps_url && (
            <a href={p.maps_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary underline">
              Vérifier sur Google Maps <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={add}><Plus className="mr-1 h-4 w-4" /> Ajouter un point de prise en charge</Button>
    </div>
  );
}
