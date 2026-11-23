import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { pdfMoney } from "./pdf-i18n";

describe("Montants PDF : espace de groupement sans glyphe manquant", () => {
  test("fr-FR : pas d'espace fine insécable (U+202F) dans le résultat", () => {
    const out = pdfMoney(3940, "EUR", "fr-FR");
    assert.equal(out, "3 940,00 EUR");
    assert.ok(!/[    ]/.test(out), `caractère exotique dans ${JSON.stringify(out)}`);
  });

  test("un montant sans séparateur de milliers n'est pas affecté", () => {
    assert.equal(pdfMoney(985, "EUR", "fr-FR"), "985,00 EUR");
  });

  test("ru-RU regroupe aussi les milliers avec un espace", () => {
    const out = pdfMoney(5140, "EUR", "ru-RU");
    assert.ok(!/[    ]/.test(out), `caractère exotique dans ${JSON.stringify(out)}`);
    assert.match(out, /^5 140[.,]00 EUR$/);
  });

  test("en-US garde ses virgules, inchangées", () => {
    assert.equal(pdfMoney(3940, "EUR", "en-US"), "3,940.00 EUR");
  });
});
