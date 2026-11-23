/*
 * trip_activities carries two independent "when" concepts that used to never
 * sync: scheduled_start (drives the Programme tab's chronological list) and
 * day/slot (drives the Planning tab's grid). Placing an activity on the grid
 * didn't touch scheduled_start, and dating it in Programme didn't touch
 * day/slot — so an activity dated in one tab stayed invisible/unordered in
 * the other. These two functions keep them derived from each other.
 */
import { GRID_SLOTS, slotFromTime, type GridSlot } from "./planning-grid";
import { fromRioInput, toRioInput } from "@/lib/rio-time";

/** Representative local hour for a slot, used when no display time narrows it down. */
const SLOT_ANCHOR_HOUR: Record<GridSlot, number> = {
  matin: 9,
  midi: 12,
  apres_midi: 15,
  soir: 20,
  nuit: 23,
};

function parseDisplayTime(time: string | null | undefined): { hour: number; minute: number } | null {
  const m = (time ?? "").match(/(\d{1,2})\s*[h:H]\s*(\d{1,2})?/);
  if (!m) return null;
  const hour = Number(m[1]);
  if (hour > 23) return null;
  const minute = m[2] ? Number(m[2]) : 0;
  return { hour, minute: minute < 60 ? minute : 0 };
}

/** Planning placement (day + slot [+ display time]) → scheduled_start (ISO, UTC). */
export function scheduledStartFromPlacement(
  day: string,
  slot: GridSlot,
  displayTime?: string | null,
): string | null {
  const parsed = parseDisplayTime(displayTime);
  const hour = parsed?.hour ?? SLOT_ANCHOR_HOUR[slot];
  const minute = parsed?.minute ?? 0;
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return fromRioInput(`${day}T${hh}:${mm}`);
}

/** scheduled_start (ISO, UTC) → the Planning placement (day + slot) it falls into. */
export function placementFromScheduledStart(
  scheduledStart: string | null | undefined,
): { day: string; slot: GridSlot } | null {
  const rioLocal = toRioInput(scheduledStart);
  if (!rioLocal) return null;
  const [day, time] = rioLocal.split("T");
  const slot = (slotFromTime(time) ?? GRID_SLOTS[0]) as GridSlot;
  return { day, slot };
}
