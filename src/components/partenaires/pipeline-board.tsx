import { useState } from "react";
import { CalendarClock, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  PIPELINE_COLUMNS,
  fmtDate,
  isNewApplication,
  isOverdue,
  pipelineOrder,
  type Partner,
} from "@/lib/ops/partenaires";
import { ContactButtons, KindPill, NewBadge, StatusMenu, StatusPill } from "./shared";

export function PipelineBoard({
  partners,
  onOpen,
}: {
  partners: Partner[];
  onOpen: (id: string) => void;
}) {
  const [mobileCol, setMobileCol] = useState<string | null>(null);
  const columns = PIPELINE_COLUMNS.map((col) => ({
    col,
    items: partners.filter((p) => col.statuses.includes(p.status)).sort(pipelineOrder),
  }));
  // Sur téléphone, une étape à la fois : celle choisie, sinon la première qui a des partenaires.
  const current =
    mobileCol ?? columns.find((c) => c.items.length > 0)?.col.key ?? PIPELINE_COLUMNS[0]?.key;
  return (
    <div className="space-y-3">
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 md:hidden">
        {columns.map(({ col, items }) => (
          <button
            key={col.key}
            type="button"
            onClick={() => setMobileCol(col.key)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
              current === col.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground",
            )}
          >
            {col.label}
            <span className={current === col.key ? "opacity-80" : "text-muted-foreground"}>
              {items.length}
            </span>
          </button>
        ))}
      </div>
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      {columns.map(({ col, items }) => {
        return (
          <div
            key={col.key}
            className={cn(
              "min-w-0 flex-col rounded-lg bg-muted/30 p-2",
              current === col.key ? "flex" : "hidden md:flex",
            )}
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <h3 className="text-xs font-medium">{col.label}</h3>
              <span className="text-[11px] text-muted-foreground">{items.length}</span>
            </div>
            <div className="flex flex-col gap-2">
              {items.length === 0 && (
                <p className="rounded-md border border-dashed border-border/60 px-3 py-6 text-center text-[11px] text-muted-foreground">
                  Vide
                </p>
              )}
              {items.map((p) => (
                <PipelineCard
                  key={p.id}
                  partner={p}
                  showStatus={col.statuses.length > 1}
                  onOpen={() => onOpen(p.id)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
    </div>
  );
}

function PipelineCard({
  partner: p,
  showStatus,
  onOpen,
}: {
  partner: Partner;
  showStatus: boolean;
  onOpen: () => void;
}) {
  const overdue = isOverdue(p);
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        "cursor-pointer space-y-2 p-3 transition-colors hover:border-primary/40",
        isNewApplication(p) && "border-primary/50",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-1">
            {isNewApplication(p) && <NewBadge />}
            {showStatus && <StatusPill status={p.status} />}
          </div>
          <p className="truncate text-sm font-medium">{p.name}</p>
        </div>
        <StatusMenu partner={p} size="icon" />
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
        <KindPill kind={p.kind} />
        {p.location && (
          <span className="inline-flex min-w-0 items-center gap-0.5">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{p.location}</span>
          </span>
        )}
      </div>
      {(p.next_action || p.next_action_at) && (
        <p
          className={cn(
            "flex items-start gap-1 text-[11px]",
            overdue ? "text-destructive" : "text-muted-foreground",
          )}
        >
          <CalendarClock className="mt-px h-3 w-3 shrink-0" />
          <span className="line-clamp-2">
            {p.next_action_at && (
              <strong className="font-medium">{fmtDate(p.next_action_at)}</strong>
            )}
            {p.next_action_at && p.next_action && " · "}
            {p.next_action}
          </span>
        </p>
      )}
      <ContactButtons partner={p} compact />
    </Card>
  );
}
