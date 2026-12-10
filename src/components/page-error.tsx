import { useRouter, Link } from "@tanstack/react-router";
import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/*
 * Erreur dans une page : on l'affiche à la place de la page seulement, le
 * menu et l'en-tête restent là. Avant, la moindre erreur remplaçait tout le
 * hub par un écran en anglais.
 */
export function PageError({ error, reset }: { error: unknown; reset?: () => void }) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : String(error ?? "");
  if (typeof console !== "undefined") console.error(error);
  // Nouvelle version mise en ligne pendant que l'onglet était ouvert : un rechargement suffit.
  const staleChunk = /dynamically imported module|Importing a module script failed|Failed to fetch/i.test(
    message,
  );
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <AlertTriangle className="h-8 w-8 text-destructive" />
      <h1 className="mt-4 text-lg font-semibold text-foreground">
        {staleChunk ? "Le hub a été mis à jour" : "Cette page n'a pas pu s'afficher"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {staleChunk
          ? "Recharge la page pour passer à la nouvelle version."
          : "Le reste du hub fonctionne. Réessaie, ou recharge la page si ça recommence."}
      </p>
      {!staleChunk && message && (
        <p className="mt-3 max-w-full break-words rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
          {message}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {staleChunk ? (
          <Button onClick={() => window.location.reload()}>
            <RotateCw />
            Recharger
          </Button>
        ) : (
          <Button
            onClick={() => {
              void router.invalidate();
              reset?.();
            }}
          >
            <RotateCw />
            Réessayer
          </Button>
        )}
        <Button asChild variant="outline">
          <Link to="/dashboard">Accueil</Link>
        </Button>
      </div>
    </div>
  );
}
