import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { accuse } from "../src/server/progress/accusation.ts";

const data = JSON.parse(readFileSync(new URL("../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", import.meta.url)));
const register = { phase: "register", turns: 0, collected: data.evidence.map(item => item.id), flags: [], unread: ["E3"], selectedWitnessId: null, transcript: [] };

test("the pinned verdict uses the exact submitted proof set and preserves register history", () => {
  for (const [witness, documents, verdict] of [
    ["elias", ["E3", "E4", "E5"], "wrong-culprit"],
    ["nora", [], "insufficient-proof"], ["nora", ["E3", "E4", "E6"], "insufficient-proof"],
    ["nora", ["E4", "E5", "E3"], "fully-proved"], ["nora", ["E3", "E4", "E5"], "fully-proved"],
  ]) {
    assert.deepEqual(accuse(data, register, witness, documents), {
      ...register, phase: "complete", submission: { witnessId: witness, evidenceIds: documents }, verdict,
    });
  }
  for (const documents of [undefined, "E3", [1], ["E3", "E3"], ["E1", "E3", "E4", "E5"], ["unowned"]]) {
    assert.equal(accuse(data, register, "nora", documents), null);
  }
  assert.equal(accuse(data, register, "unknown", []), null);
});
