import { Fragment, useState } from "react";
import { Check, ExternalLink, Pencil, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { fmtDateTime, taskKindLabel, type ValidationTask } from "@/lib/ops/ops";
import { DECISION_HELP, linkLabel, splitLinks } from "@/lib/ops/decisions";
import type { ValidationActions } from "./use-validation-actions";

/**
 * Décision à prendre (contenu avec prix, plan de com, dépense pub) : rien à envoyer à
 * quelqu'un, seulement trois choix nets. Validé = 'envoye', Pas validé = 'annule' :
 * ce sont les statuts que les agents relisent au passage suivant.
 */
export function DecisionCard({
  task,
  actions,
}: {
  task: ValidationTask;
  actions: ValidationActions;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const text = task.message_draft ?? "";
  const links = Array.from(
    new Set(
      splitLinks(text)
        .filter((p) => p.url)
        .map((p) => p.url!),
    ),
  );
  const help = DECISION_HELP[task.kind];
  const overdue = new Date(task.due_at).getTime() < Date.now();

  const startEdit = () => {
    setDraft(text);
    setEditing(true);
  };
  const save = async (thenApprove: boolean) => {
    setBusy(true);
    const ok = await actions.saveDraft(task, draft);
    setBusy(false);
    if (!ok) return;
    setEditing(false);
    if (thenApprove) void actions.approve({ ...task, message_draft: draft });
  };

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{taskKindLabel(task.kind)}</Badge>
          <span className={`text-xs ${overdue ? "text-destructive" : "text-muted-foreground"}`}>
            avant le {fmtDateTime(task.due_at)}
          </span>
        </div>
        <h3 className="break-words text-base font-medium leading-snug">{task.title}</h3>
      </div>

      {editing ? (
        <div className="space-y-2">
          <Textarea
            rows={10}
            value={draft}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setEditing(false);
            }}
          />
          <div className="grid gap-2 sm:flex">
            <Button className="h-11" onClick={() => save(true)} disabled={busy}>
              <Check />
              Enregistrer et valider
            </Button>
            <Button className="h-11" variant="outline" onClick={() => save(false)} disabled={busy}>
              Enregistrer sans valider
            </Button>
            <Button className="h-11" variant="ghost" onClick={() => setEditing(false)}>
              Annuler
            </Button>
          </div>
        </div>
      ) : (
        <>
          {text ? (
            <div className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-md border bg-muted/40 p-3 text-sm leading-relaxed">
              {splitLinks(text).map((p, i) =>
                p.url ? (
                  <a
                    key={i}
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline underline-offset-2"
                  >
                    {linkLabel(p.url)}
                  </a>
                ) : (
                  <Fragment key={i}>{p.text}</Fragment>
                ),
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Pas de détail joint.</p>
          )}
          {links.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {links.map((url) => (
                <Button key={url} asChild variant="outline" size="sm">
                  <a href={url} target="_blank" rel="noreferrer">
                    <ExternalLink />
                    {linkLabel(url)}
                  </a>
                </Button>
              ))}
            </div>
          )}
        </>
      )}

      {!editing && (
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-2">
            <Button
              className="h-12 bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={() => actions.approve(task)}
            >
              <Check />
              Validé
            </Button>
            <Button
              className="h-12 border-destructive/50 text-destructive hover:bg-destructive/10"
              variant="outline"
              onClick={() => actions.reject(task)}
            >
              <X />
              Pas validé
            </Button>
            <Button className="h-12" variant="outline" onClick={startEdit}>
              <Pencil />
              Modifier
            </Button>
          </div>
          {help && <p className="text-xs text-muted-foreground">{help}</p>}
        </div>
      )}
    </Card>
  );
}
