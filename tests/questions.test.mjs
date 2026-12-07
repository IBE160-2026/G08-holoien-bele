import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { askQuestion, availableQuestions } from "../src/server/progress/questions.ts";

const data = JSON.parse(readFileSync(new URL("../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", import.meta.url)));
const start = witness => ({ phase: "register", selectedWitnessId: witness, turns: 12, collected: data.initial_evidence,
  flags: data.initial_flags, unread: [], transcript: [] });
const ask = (save, id) => askQuestion(data.questions, save, save.selectedWitnessId, id);

test("all opening choices and evidence/flag prerequisites use the frozen definition", () => {
  for (const witness of data.characters) {
    const state = start(witness.id);
    assert.equal(availableQuestions(data.questions, state).length, 4);
    for (const q of data.questions.filter(q => q.character_id === witness.id && q.requires_all.length)) {
      assert.equal(ask(state, q.id), null);
      const unlocked = { ...state, collected: [...state.collected, ...q.requires_all.filter(id => data.evidence.some(e => e.id === id))],
        flags: [...state.flags, ...q.requires_all.filter(id => !data.evidence.some(e => e.id === id))] };
      assert.ok(availableQuestions(data.questions, unlocked).some(option => option.id === q.id));
      assert.equal(ask(unlocked, q.id).turns, 11);
    }
  }
});

test("responses use authored priority and rereading always preserves the first committed exchange", () => {
  const state = start("nora");
  const initial = ask(state, "N-Q4");
  const changed = { ...state, flags: ["nora_return_admitted", "nora_confessed"] };
  const answers = data.questions.find(q => q.id === "N-Q4").responses;
  assert.equal(initial.transcript[0].responseId, answers[2].id);
  assert.equal(initial.transcript[0].answer, answers[2].text);
  assert.equal(ask({ ...state, flags: ["nora_return_admitted"] }, "N-Q4").transcript[0].answer, answers[1].text);
  assert.equal(ask(changed, "N-Q4").transcript[0].answer, answers[0].text);
  const saved = { ...initial, flags: changed.flags, turns: 0 };
  assert.equal(ask(saved, "N-Q4"), saved);
  assert.equal(availableQuestions(data.questions, saved).find(q => q.id === "N-Q4").cost, 0);
  assert.equal(ask(saved, "N-Q1"), null);
  assert.equal(ask(state, "E-Q2"), null);
  assert.equal(askQuestion(data.questions, state, "elias", "E-Q2"), null);
});

test("history preserves chronological order, stable witness lines and one copy of each discovery", () => {
  const first = ask(start("elias"), "E-Q2");
  const second = ask({ ...first, selectedWitnessId: "june" }, "J-Q2");
  const third = ask({ ...second, selectedWitnessId: "elias" }, "E-F1");
  assert.deepEqual(third.transcript.map(e => [e.witnessId, e.line]), [["elias", 1], ["june", 1], ["elias", 3]]);
  assert.deepEqual(third.unread, ["E4", "E3"]);
  assert.equal(third.turns, 9);
  const alreadyFiled = ask({ ...start("elias"), collected: first.collected }, "E-Q2");
  assert.deepEqual(alreadyFiled.collected, first.collected);
  assert.deepEqual(alreadyFiled.unread, []);
});
