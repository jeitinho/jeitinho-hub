/**
 * Écran affiché pendant le premier chargement du hub (rendu dès le HTML serveur,
 * car l'espace connecté est en `ssr: false`) : évite l'écran vide d'une ou deux secondes.
 */
export function AppLoading() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background" role="status" aria-live="polite">
      <span className="font-serif text-2xl tracking-[0.2em] text-foreground">JEITINHO</span>
      <span className="h-1 w-24 overflow-hidden rounded-full bg-muted">
        <span className="block h-full w-1/2 animate-pulse rounded-full bg-primary" />
      </span>
      <span className="sr-only">Chargement du hub…</span>
    </div>
  );
}
