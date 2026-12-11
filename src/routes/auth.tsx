import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { JeitinhoLogo } from "@/components/jeitinho-logo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({ meta: [{ title: "Connexion — JEITINHO Platform" }] }),
});

function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickPhoto = (file: File | null) => {
    if (file && !file.type.startsWith("image/")) return toast.error("Choisis une image (photo de toi).");
    if (file && file.size > 5 * 1024 * 1024) return toast.error("Photo trop lourde (5 Mo maximum).");
    setPhoto(file);
    setPhotoPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return file ? URL.createObjectURL(file) : null;
    });
  };

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" }).then((r) => {
      if (r.ok) window.location.assign("/dashboard");
    });
  }, []);

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) return toast.error(body?.error ?? "Connexion impossible.");
      if (body?.session?.access_token && body?.session?.refresh_token) {
        await supabase.auth.setSession({ access_token: body.session.access_token, refresh_token: body.session.refresh_token });
      }
      window.location.assign("/dashboard");
    } catch {
      toast.error("Connexion impossible.");
    } finally {
      setLoading(false);
    }
  };

  const onSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) return toast.error("Ajoute ta photo pour créer ton compte.");
    setLoading(true);
    try {
      // La photo part avec l'inscription : l'équipe la voit dès la validation du compte.
      const form = new FormData();
      form.set("email", email);
      form.set("password", password);
      form.set("fullName", fullName);
      form.set("photo", photo);
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) return toast.error(body?.error ?? "Création impossible.");
      toast.success(body?.message ?? "Compte créé. Il sera activé après validation.");
      if (body?.session?.access_token && body?.session?.refresh_token) {
        await supabase.auth.setSession({ access_token: body.session.access_token, refresh_token: body.session.refresh_token });
      }
      if (body?.active) window.location.assign("/dashboard");
    } catch {
      toast.error("Création impossible.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[oklch(0.204_0.008_60)] lg:block">
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(ellipse at 30% 20%, oklch(0.564 0.128 42.5 / 0.35), transparent 60%), radial-gradient(ellipse at 80% 90%, oklch(0.86 0.08 65 / 0.15), transparent 55%)" }} />
        <div className="relative flex h-full flex-col justify-between p-12 text-cream">
          <JeitinhoLogo className="h-8 w-auto" />
          <div>
            <p className="tracked mb-6 text-[11px] text-peach/80">Le back-office</p>
            <h1 className="text-cream max-w-md text-5xl font-medium leading-[1.1] font-display">
              Découvrez le Brésil <em className="text-peach not-italic" style={{ fontStyle: "italic" }}>autrement.</em>
            </h1>
            <p className="text-cream/60 mt-6 max-w-sm text-sm leading-relaxed">Le système d'exploitation complet de JEITINHO. Conciergerie, contenus, voyages, blog — une seule interface, une seule vérité.</p>
          </div>
          <p className="text-cream/40 text-xs">© {new Date().getFullYear()} JEITINHO BR</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex justify-center"><JeitinhoLogo className="h-8 w-auto" /></div>
          <Tabs defaultValue="signin">
            <TabsList className="grid w-full grid-cols-2 bg-transparent p-0 mb-6">
              <TabsTrigger value="signin" className="tracked text-[11px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-3">Connexion</TabsTrigger>
              <TabsTrigger value="signup" className="tracked text-[11px] rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-3">Créer un compte</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <form onSubmit={onLogin} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="password">Mot de passe</Label><Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
                <Button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "..." : "Se connecter"}</Button>
                <p className="text-center text-xs text-muted-foreground"><a href="/reset-password" className="hover:text-foreground">Mot de passe oublié ?</a></p>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={onSignup} className="space-y-4">
                <div className="flex items-center gap-4">
                  <label
                    htmlFor="photo"
                    className="relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-primary/40 bg-primary/5 text-center text-[11px] leading-tight text-primary transition-colors hover:bg-primary/10"
                  >
                    {photoPreview ? (
                      <img src={photoPreview} alt="Ta photo" className="h-full w-full object-cover" />
                    ) : (
                      <span className="px-2">Ajouter ma photo</span>
                    )}
                  </label>
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">Ta photo (obligatoire)</p>
                    <p className="text-xs text-muted-foreground">Une photo de toi, visage visible. Elle apparaît dans le hub à côté de ton nom.</p>
                    {photo && (
                      <button type="button" onClick={() => pickPhoto(null)} className="mt-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                        Changer de photo
                      </button>
                    )}
                  </div>
                  <input
                    id="photo"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)}
                  />
                </div>
                <div className="space-y-2"><Label htmlFor="name">Nom complet</Label><Input id="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="email2">Email</Label><Input id="email2" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                <div className="space-y-2"><Label htmlFor="password2">Mot de passe</Label><Input id="password2" type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} /><p className="text-xs text-muted-foreground">10 caractères minimum.</p></div>
                <Button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "..." : "Créer mon compte"}</Button>
                <p className="text-xs text-muted-foreground text-center">Les nouveaux comptes attendent une validation administrateur avant accès au Hub.</p>
              </form>
            </TabsContent>
          </Tabs>
          <p className="mt-8 text-center text-xs text-muted-foreground"><Link to="/" className="hover:text-foreground">Retour</Link></p>
        </div>
      </div>
    </div>
  );
}
