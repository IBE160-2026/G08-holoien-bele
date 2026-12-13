import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { askQuestion, confront, presentationTerms } from "../src/server/progress/questions.ts";

const data = JSON.parse(readFileSync(new URL("../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", import.meta.url)));
const initial = () => ({ phase: "register", turns: 12, selectedWitnessId: null, collected: data.initial_evidence,
  unread: [], flags: data.initial_flags, transcript: [] });

test("all 18 witness/document pairs deliver authored text once and keep the original response available", () => {
  for (const person of data.characters) {
    for (const item of data.evidence) {
      const state = { ...initial(), selectedWitnessId: person.id, collected: data.evidence.map(e => e.id), flags: ["nora_return_admitted", "nora_payments_presented"] };
      const first = data.confrontations.find(c => c.character_id === person.id && c.evidence_id === item.id).responses[0];
      const next = confront(data, state, person.id, item.id);
      assert.deepEqual(presentationTerms(data.confrontations, state, item.id), { cost: 1 });
      assert.equal(next.turns, 11);
      assert.equal(next.transcript[0].answer, first.text);
      assert.equal(next.transcript[0].responseId, first.id);
      assert.deepEqual(presentationTerms(data.confrontations, next, item.id), { cost: 0, previousLine: 1 });
      assert.equal(confront(data, next, person.id, item.id), next);
      const empty = { ...state, turns: 0 };
      assert.equal(confront(data, empty, person.id, item.id), null);
      const exhausted = { ...next, turns: 0 };
      assert.equal(confront(data, exhausted, person.id, item.id), exhausted);
    }
  }
  const nora = { ...initial(), selectedWitnessId: "nora" };
  assert.equal(confront(data, nora, "elias", "E1"), null);
  assert.equal(confront(data, nora, "nora", "E5"), null);
});

function play(state, id) {
  const question = data.questions.find(q => q.id === id);
  if (question) return askQuestion(data.questions, { ...state, selectedWitnessId: question.character_id }, question.character_id, id);
  const pair = data.confrontations.find(c => c.id === id);
  return confront(data, { ...state, selectedWitnessId: pair.character_id }, pair.character_id, pair.evidence_id);
}
for (const route of [
  ["E-Q2", "J-Q2", "C-nora-E3", "C-nora-E4"],
  ["N-Q1", "J-Q1", "J-Q2", "J-Q3", "E-Q1", "E-Q2", "C-nora-E3", "N-F1", "C-nora-E4"],
]) {
  test(`the authored ${route.length}-turn route files every proof item with stable mixed transcript lines`, () => {
    const save = route.reduce(play, initial());
    assert.equal(save.turns, 12 - route.length);
    assert.equal(save.phase, "register");
    for (const id of data.required_proof) assert.ok(save.unread.includes(id));
    save.transcript.forEach((line, index) => {
      assert.equal(line.line, 1 + 2 * save.transcript.slice(0, index).filter(other => other.witnessId === line.witnessId).length);
    });
    assert.equal(confront(data, save, "nora", "E4"), save);
  });
}

for (const [firstId, secondId] of [["E3", "E4"], ["E4", "E3"]]) {
  test(`Nora gives one admission when ${secondId} follows ${firstId}, even on the last turn`, () => {
    const first = ["E-Q2", "J-Q2", "C-elias-" + secondId, "C-nora-" + firstId].reduce(play, initial());
    assert.equal(first.collected.includes("E5"), false);
    assert.equal(confront(data, first, "nora", firstId), first);
    const admission = confront(data, { ...first, turns: 1 }, "nora", secondId);
    assert.equal(admission.turns, 0);
    assert.deepEqual(admission.transcript.slice(0, -1), first.transcript);
    assert.equal(admission.transcript.at(-1).responseId, `C-nora-${secondId}-admission`);
    assert.deepEqual(admission.collected.filter(id => id === "E5"), ["E5"]);
    for (const [line, evidenceId] of [[1, firstId], [3, secondId]]) {
      assert.deepEqual(presentationTerms(data.confrontations, admission, evidenceId), { cost: 0, previousLine: line });
      assert.equal(confront(data, admission, "nora", evidenceId), admission);
    }
  });
}
