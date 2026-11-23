import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { placementFromScheduledStart, scheduledStartFromPlacement } from "./schedule-sync";

describe("Synchro planning ⇄ programme", () => {
  test("un placement sur la grille donne un scheduled_start en heure de Rio", () => {
    const iso = scheduledStartFromPlacement("2026-12-26", "apres_midi");
    // 15h00 heure de Rio (UTC-3) = 18h00 UTC.
    assert.equal(iso, "2026-12-26T18:00:00.000Z");
  });

  test("une heure affichée précise l'emporte sur l'ancre du créneau", () => {
    const iso = scheduledStartFromPlacement("2026-12-26", "soir", "19h30");
    assert.equal(iso, "2026-12-26T22:30:00.000Z");
  });

  test("aller-retour : placement → scheduled_start → même placement", () => {
    const iso = scheduledStartFromPlacement("2026-12-26", "matin", "09h15");
    const back = placementFromScheduledStart(iso);
    assert.deepEqual(back, { day: "2026-12-26", slot: "matin" });
  });

  test("un scheduled_start après minuit UTC reste sur le bon jour (heure de Rio)", () => {
    // 2026-12-27T01:00:00Z = 2026-12-26T22:00 à Rio (UTC-3) → encore le 26, créneau soir.
    const back = placementFromScheduledStart("2026-12-27T01:00:00.000Z");
    assert.deepEqual(back, { day: "2026-12-26", slot: "soir" });
  });

  test("sans date, rien à synchroniser", () => {
    assert.equal(scheduledStartFromPlacement("", "matin" as never), null);
    assert.equal(placementFromScheduledStart(null), null);
    assert.equal(placementFromScheduledStart(undefined), null);
  });
});
