import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageShell } from "@/components/page-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, BookUser, ChevronDown, FileText, Save, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { createClient, fetchClients, type ClientRecord } from "@/lib/clients-gateway";
import { LEGAL_TYPES, type LegalType } from "@/lib/invoices/status";

export const Route = createFileRoute("/_authenticated/clients/new")({
  component: NewClient,
  head: () => ({ meta: [{ title: "Nouveau client — JEITINHO" }] }),
});

/** Compare les numéros sur leurs 9 derniers chiffres (ignore indicatif, espaces, 0 initial). */
function phoneKey(value: string | null | undefined) {
  const digits = (value ?? "").replace(/\D/g, "");
  return digits.length >= 8 ? digits.slice(-9) : "";
}

function nameKey(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

type ContactPick = { name?: string[]; email?: string[]; tel?: string[] };
type ContactsApi = { select: (props: string[], opts?: { multiple?: boolean }) => Promise<ContactPick[]> };

/** Sélecteur de contacts du téléphone (Chrome Android). Absent ailleurs : le bouton ne s'affiche pas. */
function contactsApi(): ContactsApi | null {
  if (typeof navigator === "undefined") return null;
  const api = (navigator as unknown as { contacts?: ContactsApi }).contacts;
  return api && typeof api.select === "function" ? api : null;
}

function NewClient() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [showBilling, setShowBilling] = useState(false);
  const [legalType, setLegalType] = useState<LegalType>("individual");
  const [companyName, setCompanyName] = useState("");
  const [siret, setSiret] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const canPickContact = useMemo(() => contactsApi() !== null, []);

  // Liste déjà en cache si on vient de la page Clients : sert à repérer les doublons.
  const clientsQ = useQuery({ queryKey: ["clients"], queryFn: fetchClients, staleTime: 60_000 });

  const duplicate = useMemo<{ client: ClientRecord; reason: string } | null>(() => {
    const list = clientsQ.data ?? [];
    const mail = email.trim().toLowerCase();
    const tel = phoneKey(phone);
    const name = nameKey(fullName);
    for (const client of list) {
      if (mail && client.email && client.email.trim().toLowerCase() === mail) return { client, reason: "même e-mail" };
      if (tel && phoneKey(client.phone) === tel) return { client, reason: "même téléphone" };
    }
    if (name.length >= 4) {
      const byName = list.find((client) => nameKey(client.full_name) === name);
      if (byName) return { client: byName, reason: "même nom" };
    }
    return null;
  }, [clientsQ.data, email, phone, fullName]);

  const phoneNeedsPrefix = /^0\d/.test(phone.replace(/\s/g, ""));

  const pickContact = async () => {
    const api = contactsApi();
    if (!api) return;
    try {
      const [contact] = await api.select(["name", "email", "tel"], { multiple: false });
      if (!contact) return;
      if (contact.name?.[0]) setFullName(contact.name[0]);
      if (contact.tel?.[0]) setPhone(contact.tel[0]);
      if (contact.email?.[0]) setEmail(contact.email[0]);
    } catch {
      // Sélecteur fermé sans choix : rien à faire.
    }
  };

  const save = async (then: "fiche" | "devis") => {
    if (!fullName.trim()) {
      toast.error("Indique au moins le nom du client.");
      return;
    }
    setSaving(true);
    try {
      const client = await createClient({
        full_name: fullName.trim(),
        email: email.trim() || null,
        phone: phone.trim() || null,
        notes: notes.trim() || null,
        legal_type: legalType,
        company_name: legalType === "company" ? companyName.trim() || null : null,
        siret: legalType === "company" ? siret.trim() || null : null,
        vat_number: legalType === "company" ? vatNumber.trim() || null : null,
        billing_address: billingAddress.trim() || null,
        source: "manual",
        status: "client",
        stage: "nouveau",
        tags: [],
      });
      await queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast.success(`${client.full_name} est ajouté à tes clients`);
      if (then === "devis") navigate({ to: "/devis/new", search: { clientId: client.id } });
      else navigate({ to: "/clients/$id", params: { id: client.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Le client n'a pas pu être créé. Réessaie.");
    } finally {
      setSaving(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void save("fiche");
  };

  return (
    <PageShell eyebrow="Base clients" title="Nouveau client" description="Le nom suffit pour commencer. Tu pourras compléter la fiche plus tard.">
      <div className="mb-5">
        <Link to="/clients">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Clients
          </Button>
        </Link>
      </div>
      <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-5">
        <Card className="space-y-4 border-border/60 p-5 sm:p-6">
          {canPickContact && (
            <Button type="button" variant="outline" className="w-full" onClick={pickContact}>
              <BookUser className="mr-2 h-4 w-4" />
              Importer depuis mes contacts
            </Button>
          )}
          <div>
            <Label htmlFor="client-name">Nom</Label>
            <Input
              id="client-name"
              className="mt-1.5"
              required
              autoFocus
              autoComplete="off"
              autoCapitalize="words"
              enterKeyHint="next"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Prénom Nom"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="client-phone">Téléphone / WhatsApp</Label>
              <Input
                id="client-phone"
                className="mt-1.5"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                enterKeyHint="next"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+33 6… / +55 21…"
              />
              {phoneNeedsPrefix && (
                <p className="mt-1.5 text-xs text-muted-foreground">Ajoute l'indicatif (+33, +55…) pour pouvoir lui écrire sur WhatsApp depuis le hub.</p>
              )}
            </div>
            <div>
              <Label htmlFor="client-email">E-mail</Label>
              <Input
                id="client-email"
                className="mt-1.5"
                type="email"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                enterKeyHint="next"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@email.com"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="client-notes">Notes (facultatif)</Label>
            <Textarea
              id="client-notes"
              className="mt-1.5 min-h-20"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Dates, envies, qui l'a recommandé…"
            />
          </div>

          {duplicate && (
            <div className="flex items-start gap-3 rounded-md border border-amber-300/70 bg-amber-50 p-3 text-sm text-amber-900">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {duplicate.client.full_name} existe déjà ({duplicate.reason}).{" "}
                <Link to="/clients/$id" params={{ id: duplicate.client.id }} className="font-medium underline underline-offset-2">
                  Ouvrir sa fiche
                </Link>
              </p>
            </div>
          )}

          <div className="border-t border-border/60 pt-3">
            <button
              type="button"
              className="flex w-full items-center justify-between py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              onClick={() => setShowBilling((v) => !v)}
              aria-expanded={showBilling}
            >
              Infos de facturation (facultatif)
              <ChevronDown className={`h-4 w-4 transition-transform ${showBilling ? "rotate-180" : ""}`} />
            </button>
            {showBilling && (
              <div className="mt-4 space-y-4">
                <div>
                  <Label>Type de client</Label>
                  <Select value={legalType} onValueChange={(v) => setLegalType(v as LegalType)}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LEGAL_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {legalType === "company" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2"><Label>Raison sociale</Label><Input className="mt-1.5" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Nom de la société" /></div>
                    <div><Label>SIRET</Label><Input className="mt-1.5" inputMode="numeric" value={siret} onChange={(e) => setSiret(e.target.value)} /></div>
                    <div><Label>N° TVA intracommunautaire</Label><Input className="mt-1.5" value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} /></div>
                  </div>
                )}
                <div><Label>Adresse de facturation</Label><Textarea className="mt-1.5 min-h-20" value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} placeholder="Numéro, rue, code postal, ville, pays" /></div>
              </div>
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row-reverse">
          <Button type="submit" className="btn-primary h-11 flex-1" disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Création…" : "Créer le client"}
          </Button>
          <Button type="button" variant="outline" className="h-11 flex-1" disabled={saving} onClick={() => void save("devis")}>
            <FileText className="mr-2 h-4 w-4" />
            Créer et faire un devis
          </Button>
        </div>
      </form>
    </PageShell>
  );
}
