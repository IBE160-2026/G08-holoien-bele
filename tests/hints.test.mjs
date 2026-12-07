import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { selectHint } from "../src/server/progress/questions.ts";

const data = JSON.parse(readFileSync(new URL("../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", import.meta.url)));
const text = id => data.hint_rules.find(rule => rule.id === id).text;

test("milestone combinations select the first authored match independently of positive budget, with zero overriding all", () => {
  for (const [collected, flags, expected] of [
    [[], [], "H-landing"],
    [["E4"], [], "H-landing"],
    [["E3"], [], "H-return"],
    [["E3", "E4"], [], "H-return"],
    [["E3"], ["nora_return_admitted"], "H-payments"],
    [["E3", "E4"], ["nora_return_admitted"], "H-combine"],
    [["E3", "E4", "E5"], ["nora_return_admitted", "nora_confessed"], "H-ready"],
  ]) {
    for (const archive of [[], ["E6"]]) {
      for (let turns = 0; turns <= data.starting_turns; turns++) {
        const save = { collected: [...data.initial_evidence, ...collected, ...archive], flags, turns };
        const before = structuredClone(save);
        const hint = selectHint(data.hint_rules, save);
        assert.equal(hint, text(turns ? expected : "H-zero"));
        assert.equal(selectHint(data.hint_rules, save), hint);
        assert.deepEqual(save, before);
      }
    }
  }
});
