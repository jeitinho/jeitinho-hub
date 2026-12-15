import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Fragment, useEffect } from "react";
import { z } from "zod";
import { Bell, ClipboardCheck } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingRows } from "@/components/loading-rows";
import { supabase } from "@/integrations/supabase/client";
import { fmtDateTime } from "@/lib/ops/ops";
import { linkLabel, splitLinks } from "@/lib/ops/decisions";

/** ?id=<n> : ouvert depuis une notification, la page descend sur ce message. */
const searchSchema = z.object({ id: z.coerce.number().optional().catch(undefined) });

export const Route = createFileRoute("/_authenticated/messages")({
  validateSearch: searchSchema,
  component: MessagesPage,
  head: () => ({ meta: [{ title: "Messages des agents — JEITINHO" }] }),
});

type InboxRow = { id: number; created_at: string; msg: string; level: string };

const LEVELS: Record<string, { label: string; variant: "destructive" | "secondary" | "outline" }> =
  {
    urgent: { label: "Urgent", variant: "destructive" },
    jour: { label: "Notifié", variant: "secondary" },
    semaine: { label: "Sans notification", variant: "outline" },
  };

async function fetchInbox(): Promise<InboxRow[]> {
  // rafael_inbox n'est pas dans les types générés : lecture typée à la main, protégée par RLS (can_manage).
  type Res = { data: unknown[] | null; error: { message: string } | null };
  type Untyped = {
    from: (t: string) => {
      select: (c: string) => {
        order: (c: string, o: { ascending: boolean }) => { limit: (n: number) => Promise<Res> };
      };
    };
  };
  const res = await (supabase as unknown as Untyped)
    .from("rafael_inbox")
    .select("id,created_at,msg,level")
    .order("id", { ascending: false })
    .limit(100);
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? []) as InboxRow[];
}

function MessagesPage() {
  const { id: focus } = Route.useSearch();
  const q = useQuery({ queryKey: ["rafael-inbox"], queryFn: fetchInbox, refetchInterval: 60_000 });

  useEffect(() => {
    if (!focus || q.isLoading) return;
    document.getElementById(`msg-${focus}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focus, q.isLoading]);

  return (
    <PageShell
      eyebrow="Pilotage"
      title="Messages des agents"
      description="Tout ce que les agents t'envoient, en entier. Les notifications du téléphone ouvrent cette page."
      actions={
        <Button asChild variant="outline" className="h-11">
          <Link to="/a-valider">
            <ClipboardCheck />À valider
          </Link>
        </Button>
      }
    >
      {q.isLoading && <LoadingRows />}
      {q.error && (
        <Card className="border-destructive/40 p-6 text-sm">{(q.error as Error).message}</Card>
      )}
      {!q.isLoading && !q.error && !q.data?.length && (
        <Card className="border-dashed p-12 text-center">
          <Bell className="mx-auto mb-4 h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">Aucun message pour l'instant.</p>
        </Card>
      )}
      <div className="space-y-3">
        {q.data?.map((m) => {
          const lvl = LEVELS[m.level] ?? LEVELS.jour;
          return (
            <Card
              key={m.id}
              id={`msg-${m.id}`}
              className={`scroll-mt-24 space-y-2 p-4 ${
                focus === m.id ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{fmtDateTime(m.created_at)}</span>
                <Badge variant={lvl.variant}>{lvl.label}</Badge>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                {splitLinks(m.msg).map((p, i) =>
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
              </p>
            </Card>
          );
        })}
      </div>
    </PageShell>
  );
}
