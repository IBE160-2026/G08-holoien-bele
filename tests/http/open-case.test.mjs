import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { query } from "../support/compose-db.mjs";
import { sessionFixture } from "../support/session-clock.mjs";
import { exhaustWithDeflection } from "../support/exhausted-register.mjs";
import { failReceipt } from "../support/receipt-failure.mjs";

const origin = "http://127.0.0.1:3000";
const data = JSON.parse(readFileSync(new URL("../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", import.meta.url)));
const caseId = data.case_id;
const password = "Study the appointment note";
const command = () => ({ caseId, actionId: randomUUID(), expectedRevision: 0, action: { type: "open" } });
const viewPath = "/api/progress/" + caseId;

function post(path, body, cookie = "", requestOrigin = origin, headers = {}) {
  return fetch(origin + path, { method: "POST", headers: { Origin: requestOrigin, Cookie: cookie, "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
}
const read = (path, cookie) => fetch(origin + path, { headers: { Cookie: cookie } });
async function account(t) {
  const username = "case_" + randomUUID().slice(0, 12).replaceAll("-", "");
  const result = await post("/api/account/register", { username, password });
  assert.equal(result.status, 201);
  t.after(() => query(`DELETE FROM readback.accounts WHERE username_key = '${username}'`));
  return { username, cookie: result.headers.get("set-cookie").split(";")[0] };
}

async function expectError(response, status, code) {
  assert.equal(response.status, status);
  assert.equal((await response.json()).code, code);
  assert.match(response.headers.get("cache-control"), /no-store/);
}

test("two sessions race to open one owned slot, reconcile the original receipt and keep newer state", async t => {
  const owner = await account(t);
  const other = await account(t);
  const second = await post("/api/account/sign-in", { username: owner.username, password });
  const secondCookie = second.headers.get("set-cookie").split(";")[0];
  const unopened = { caseId, revision: 0, state: { phase: "unopened" } };
  assert.deepEqual(await (await read(viewPath, owner.cookie)).json(), unopened);

  const commands = [command(), command()];
  const results = await Promise.all(commands.map((item, i) => post("/api/progress", item, i ? secondCookie : owner.cookie)));
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
  const winner = results.findIndex(r => r.ok);
  await expectError(results[1 - winner], 409, "STALE_PROGRESS");
  const sent = commands[winner];
  const result = await results[winner].json();
  const { attemptId } = result.outcome;
  const expected = {
    caseId, revision: 1,
    state: { phase: "briefing", attemptId, caseVersion: data.version, turns: 12, briefing: data.player_briefing,
      selectedWitnessId: null, questions: [], witnesses: [], transcript: [],
      evidence: data.initial_evidence.map(id => {
        const { title, text } = data.evidence.find(e => e.id === id);
        return { id, title, text, unread: false };
      }) },
  };
  assert.deepEqual(result, { outcome: { actionId: sent.actionId, attemptId, revision: 1, turnsCharged: 0, discovered: [] }, current: expected });
  assert.deepEqual(await (await read(viewPath, owner.cookie)).json(), expected);
  assert.deepEqual(await (await read(viewPath, other.cookie)).json(), unopened);
  const receiptPath = viewPath + "/receipts/" + sent.actionId;
  await expectError(await read(receiptPath, ""), 401, "SESSION_EXPIRED");
  await expectError(await read(receiptPath, other.cookie), 404, "RECEIPT_NOT_FOUND");
  await expectError(await post("/api/progress", { ...sent, expectedRevision: 1 }, owner.cookie), 409, "ACTION_ID_REUSE");
  await expectError(await post("/api/progress", { ...sent, action: { type: "restart" } }, owner.cookie), 409, "ACTION_ID_REUSE");
  await expectError(await read(viewPath + "/receipts/" + commands[1 - winner].actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  // Model a later committed revision without exposing a future game action.
  query(`UPDATE readback.save_slots SET revision = 2 WHERE attempt_id = '${attemptId}'`);
  const historical = { outcome: result.outcome, current: { ...expected, revision: 2 } };
  assert.deepEqual(await (await post("/api/progress", sent, owner.cookie)).json(), historical);
  assert.deepEqual(await (await read(receiptPath, owner.cookie)).json(), historical);
  const ownResult = await (await post("/api/progress", sent, other.cookie)).json();
  assert.notEqual(ownResult.outcome.attemptId, attemptId);
  assert.equal(ownResult.current.revision, 1);
});

test("legacy payment-first saves resume with their history and can prove the case in either state", async t => {
  const legacy = JSON.parse(readFileSync(new URL("../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data-1.2.json", import.meta.url)));
  for (const alreadySawBoth of [false, true]) {
    const owner = await account(t);
    let revision = 0;
    const send = async action => {
      const cmd = { ...command(), expectedRevision: revision, action };
      const response = await post("/api/progress", cmd, owner.cookie);
      assert.equal(response.status, 200);
      const result = await response.json();
      revision = result.current.revision;
      return { cmd, result };
    };
    const { result: opened } = await send({ type: "open" });
    await send({ type: "enter-register" });
    await send({ type: "ask", witnessId: "elias", questionId: "E-Q2" });
    await send({ type: "ask", witnessId: "june", questionId: "J-Q2" });
    const { cmd, result } = await send({ type: "confront", witnessId: "nora", evidenceId: "E4" });
    const where = `attempt_id = '${opened.outcome.attemptId}'`;
    const saved = JSON.parse(query(`SELECT state FROM readback.save_slots WHERE ${where}`));
    saved.flags = saved.flags.filter(flag => flag !== "nora_payments_presented");
    if (alreadySawBoth) {
      const response = legacy.confrontations.find(pair => pair.id === "C-nora-E3").responses[0];
      saved.transcript.push({ witnessId: "nora", evidenceId: "E3", line: 3, prompt: "Presented: Landing and intercom record",
        responseId: response.id, answer: response.text });
      saved.flags.push(...response.set_flags);
      saved.turns = 0;
      revision++;
    }
    query(`UPDATE readback.save_slots SET case_version = '1.2', state = '${JSON.stringify(saved).replaceAll("'", "''")}'::jsonb,
      revision = ${revision} WHERE ${where}`);
    const current = await (await read(viewPath, owner.cookie)).json();
    assert.equal(current.state.caseVersion, data.version);
    assert.equal(current.revision, revision);
    assert.equal(current.state.turns, saved.turns);
    assert.deepEqual(current.state.transcript.map(entry => entry.answer), saved.transcript.map(entry => entry.answer));
    assert.equal(current.state.evidence.some(card => card.id === "E5" && card.unread), alreadySawBoth);
    const retry = await post("/api/progress", cmd, owner.cookie);
    assert.equal(retry.headers.get("Readback-Receipt"), "replayed");
    assert.deepEqual(await retry.json(), { outcome: result.outcome, current });
    assert.equal(query(`SELECT case_version FROM readback.save_slots WHERE ${where}`), "1.2");
    if (!alreadySawBoth) {
      const { result: second } = await send({ type: "confront", witnessId: "nora", evidenceId: "E3" });
      assert.deepEqual(second.outcome.discovered, ["E5"]);
      assert.equal(second.outcome.turnsCharged, 1);
    }
    const { result: completed } = await send({ type: "accuse", witnessId: "nora", evidenceIds: ["E3", "E4", "E5"] });
    assert.equal(completed.outcome.verdict, "fully-proved");
    assert.equal(query(`SELECT case_version FROM readback.save_slots WHERE ${where}`), data.version);
  }
});

function secondCase(t, attemptId) {
  const fixtureCase = "fixture-" + randomUUID();
  const fixtureAttempt = randomUUID();
  const fixtureAction = randomUUID();
  // A separate authored version exists only inside this disposable database fixture.
  query(`INSERT INTO readback.case_versions VALUES ('${fixtureCase}', 'test', 'test');
    INSERT INTO readback.save_slots (account_id, case_id, case_version, revision, attempt_id, state)
      SELECT account_id, '${fixtureCase}', 'test', 7, '${fixtureAttempt}', '{"phase":"register","turns":8}'::jsonb
      FROM readback.save_slots WHERE attempt_id = '${attemptId}';
    INSERT INTO readback.action_receipts (account_id, case_id, action_id, expected_revision, action, outcome)
      SELECT account_id, case_id, '${fixtureAction}', 6, '{"type":"fixture"}', '{}'
      FROM readback.save_slots WHERE attempt_id = '${fixtureAttempt}'`);
  t.after(() => query(`DELETE FROM readback.save_slots WHERE case_id = '${fixtureCase}';
    DELETE FROM readback.case_versions WHERE case_id = '${fixtureCase}'`));
  return { fixtureCase, fixtureAttempt, fixtureAction };
}

test("Resume reads the selected owned attempt and leaves every slot and receipt untouched", async t => {
  const owner = await account(t);
  const other = await account(t);
  const ownerCommand = command();
  const otherCommand = command();
  const primary = await (await post("/api/progress", ownerCommand, owner.cookie)).json();
  const foreign = await (await post("/api/progress", otherCommand, other.cookie)).json();
  const { fixtureCase, fixtureAttempt, fixtureAction } = secondCase(t, primary.outcome.attemptId);

  const snapshots = () => query(`SELECT to_jsonb(s) FROM readback.save_slots s
      WHERE account_id IN (SELECT id FROM readback.accounts WHERE username_key IN ('${owner.username}', '${other.username}'))
      ORDER BY account_id, case_id;
    SELECT to_jsonb(r) FROM readback.action_receipts r
      WHERE account_id IN (SELECT id FROM readback.accounts WHERE username_key IN ('${owner.username}', '${other.username}'))
      ORDER BY account_id, case_id, action_id`);
  const before = snapshots();
  const resume = (id, selected = caseId) => `/api/progress/${selected}/attempts/${id}/resume`;
  const path = resume(primary.outcome.attemptId);
  const response = await post(path, {}, owner.cookie);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { current: primary.current });
  await expectError(await post(path, {}, ""), 401, "SESSION_EXPIRED");
  await expectError(await post(path, {}, owner.cookie, "https://other.invalid"), 403, "INVALID_ORIGIN");
  for (const id of [foreign.outcome.attemptId, fixtureAttempt, randomUUID()]) {
    await expectError(await post(resume(id), {}, owner.cookie), 404, "RECORD_NOT_FOUND");
  }
  await expectError(await post(resume(fixtureAttempt, fixtureCase), {}, owner.cookie), 404, "RECORD_NOT_FOUND");
  for (const id of [otherCommand.actionId, fixtureAction]) {
    await expectError(await read(viewPath + "/receipts/" + id, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  }
  assert.deepEqual(await (await read(viewPath, other.cookie)).json(), foreign.current);
  assert.equal(snapshots(), before);
});

test("a receipt insertion failure rolls back the entire open and permits the original envelope to retry", async t => {
  const { cookie } = await account(t);
  const sent = command();
  const restore = failReceipt(sent.actionId);
  try {
    await expectError(await post("/api/progress", sent, cookie), 503, "PROGRESS_UNAVAILABLE");
    assert.deepEqual(await (await read(viewPath, cookie)).json(), { caseId, revision: 0, state: { phase: "unopened" } });
    await expectError(await read(viewPath + "/receipts/" + sent.actionId, cookie), 404, "RECEIPT_NOT_FOUND");
  } finally { restore(); }
  assert.equal((await post("/api/progress", sent, cookie)).status, 200);
});

test("open rejects anonymous, cross-origin, invalid and inaccessible commands without creating a slot", async t => {
  const { cookie } = await account(t);
  const sent = command();
  await expectError(await post("/api/progress", sent), 401, "SESSION_EXPIRED");
  await expectError(await post("/api/progress", sent, cookie, "https://other.invalid"), 403, "INVALID_ORIGIN");
  await expectError(await post("/api/progress", { ...sent, owner: "somebody else" }, cookie), 400, "INVALID_INPUT");
  await expectError(await post("/api/progress", { ...sent, actionId: "invalid" }, cookie), 400, "INVALID_INPUT");
  await expectError(await post("/api/progress", { ...sent, action: { type: "open", extra: true } }, cookie), 400, "INVALID_INPUT");
  await expectError(await post("/api/progress", { ...sent, caseId: "unknown" }, cookie), 404, "RECORD_NOT_FOUND");
  await expectError(await post("/api/progress", { ...sent, expectedRevision: 1 }, cookie), 409, "STALE_PROGRESS");
  assert.equal((await (await read(viewPath, cookie)).json()).revision, 0);
});

test("enter and switch witnesses on the pinned owned attempt; duplicates return the latest view", async t => {
  const owner = await account(t);
  const other = await account(t);
  const send = (input, cookie = owner.cookie) => post("/api/progress", input, cookie);
  const act = (expectedRevision, action) => ({ caseId, actionId: randomUUID(), expectedRevision, action });
  const select = witnessId => ({ type: "select-witness", witnessId });
  const entered = { type: "enter-register" };
  const first = await (await send(command())).json();
  const id = first.outcome.attemptId;
  const snapshot = () => JSON.parse(query(`SELECT state FROM readback.save_slots WHERE attempt_id = '${id}'`));
  const legacy = snapshot();
  assert.deepEqual(Object.keys(legacy).sort(), ["collected", "phase", "transcript", "turns"]);
  await expectError(await send(act(1, select("nora"))), 400, "INVALID_INPUT");
  const enter = act(1, entered);
  await expectError(await send(enter, other.cookie), 409, "STALE_PROGRESS");
  await expectError(await send(enter, ""), 401, "SESSION_EXPIRED");
  const result = await (await send(enter)).json();
  const openings = witness => data.questions.filter(q => q.character_id === witness && !q.requires_all.length)
    .map(q => ({ id: q.id, prompt: q.prompt, cost: 1 }));
  const presentations = Object.fromEntries(data.initial_evidence.map(id => [id, { cost: 1 }]));
  const state = { ...first.current.state, phase: "register", witnesses: data.characters.map(({ id, name, role }) =>
    ({ id, name, role, questions: openings(id), presentations })) };
  assert.deepEqual(result.current, { caseId, revision: 2, state });
  const start = snapshot();
  assert.deepEqual(start, { ...legacy, phase: "register", selectedWitnessId: null, unread: [], flags: data.initial_flags });
  await expectError(await send(act(2, entered)), 400, "INVALID_INPUT");
  for (const action of [select("unknown"), { ...select("june"), turns: 99 }, { type: "select-witness" }]) {
    await expectError(await send(act(2, action)), 400, "INVALID_INPUT");
  }

  const choose = act(2, select("elias"));
  const undoFailure = failReceipt(choose.actionId);
  try {
    await expectError(await send(choose), 503, "PROGRESS_UNAVAILABLE");
    assert.deepEqual(snapshot(), start);
    await expectError(await read(viewPath + "/receipts/" + choose.actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  } finally { undoFailure(); }
  const priced = state.evidence.map(item => ({ ...item, presentation: { cost: 1 } }));
  const selected = await (await send(choose)).json();
  assert.deepEqual(selected.current, { caseId, revision: 3, state: { ...state, evidence: priced, selectedWitnessId: "elias", questions: openings("elias") } });
  assert.deepEqual(selected.outcome, { actionId: choose.actionId, attemptId: id, revision: 3, turnsCharged: 0, discovered: [] });
  await expectError(await send(act(2, select("june"))), 409, "STALE_PROGRESS");
  const switched = await (await send(act(3, select("june")))).json();
  assert.deepEqual(switched.current, { caseId, revision: 4, state: { ...state, evidence: priced, selectedWitnessId: "june", questions: openings("june") } });
  assert.deepEqual(snapshot(), { ...start, selectedWitnessId: "june" });
  assert.deepEqual((await (await send(act(4, select("june")))).json()).current, switched.current);
  assert.deepEqual(await (await send(choose)).json(), { outcome: selected.outcome, current: switched.current });
  const resume = viewPath + "/attempts/" + id + "/resume";
  assert.deepEqual(await (await post(resume, {}, owner.cookie)).json(), { current: switched.current });
  const formResume = await fetch(origin + resume, { method: "POST", headers: {
    Origin: origin, Cookie: owner.cookie, "Content-Type": "application/x-www-form-urlencoded",
  }, body: "", redirect: "manual" });
  assert.equal(formResume.status, 303);
  const landing = await read(formResume.headers.get("location"), owner.cookie);
  assert.equal(landing.status, 200);
  assert.equal(new URL(landing.url).pathname, "/interview");
  await expectError(await post(resume, {}, other.cookie), 404, "RECORD_NOT_FOUND");
  await expectError(await read(viewPath + "/receipts/" + choose.actionId, other.cookie), 404, "RECEIPT_NOT_FOUND");
  assert.deepEqual((await (await read(viewPath, other.cookie)).json()).state, { phase: "unopened" });
});

test("question races, rollback and receipt recovery preserve one owned exchange and its unread evidence", async t => {
  const owner = await account(t);
  const other = await account(t);
  const second = await post("/api/account/sign-in", { username: owner.username, password });
  const secondCookie = second.headers.get("set-cookie").split(";")[0];
  const make = (revision, action) => ({ caseId, expectedRevision: revision, actionId: randomUUID(), action });
  const ask = questionId => ({ type: "ask", witnessId: "june", questionId });
  const send = (cmd, cookie = owner.cookie) => post("/api/progress", cmd, cookie);
  const get = () => read(viewPath, owner.cookie).then(r => r.json());
  for (const cmd of [command(), make(1, { type: "enter-register" }), make(2, { type: "select-witness", witnessId: "june" })]) {
    assert.equal((await send(cmd)).status, 200);
  }
  const before = await get();
  for (const action of [ask("J-F1"), ask("E-Q2"), { ...ask("J-Q2"), witnessId: "elias" }, { ...ask("J-Q2"), answer: "invented" },
    { ...ask("J-Q2"), readEvidenceIds: ["E3"] }, { ...ask("J-Q2"), readEvidenceIds: "E1" },
    { type: "read-evidence", evidenceId: "E3" }]) {
    await expectError(await send(make(3, action)), 400, "INVALID_INPUT");
  }
  const first = make(3, ask("J-Q2"));
  const receiptPath = viewPath + "/receipts/" + first.actionId;
  const undoFailure = failReceipt(first.actionId);
  try {
    await expectError(await send(first), 503, "PROGRESS_UNAVAILABLE");
    assert.deepEqual(await get(), before);
    await expectError(await read(receiptPath, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  } finally { undoFailure(); }
  const duplicates = await Promise.all([send(first), send(first, secondCookie)]);
  assert.deepEqual(duplicates.map(r => r.headers.get("Readback-Receipt")).sort(), ["created", "replayed"]);
  const saved = await duplicates[0].json();
  assert.deepEqual(await duplicates[1].json(), saved);
  assert.deepEqual(saved.outcome, { actionId: first.actionId, attemptId: before.state.attemptId, revision: 4, turnsCharged: 1, discovered: ["E3"] });
  const original = data.questions.find(q => q.id === "J-Q2");
  assert.deepEqual(saved.current.state.transcript, [{ witnessId: "june", line: 1, questionId: original.id, prompt: original.prompt, answer: original.responses[0].text }]);
  const privateAnswer = query(`SELECT state #>> '{transcript,0,responseId}' FROM readback.save_slots WHERE attempt_id = '${before.state.attemptId}'`);
  assert.equal(privateAnswer, original.responses[0].id);
  const playerJson = JSON.stringify(saved);
  for (const hidden of [privateAnswer, "author_truth_note", "requires_all", "grant_evidence", data.solution_text]) {
    assert.equal(playerJson.includes(hidden), false);
  }
  assert.equal(saved.current.state.evidence.find(e => e.id === "E3").unread, true);
  await expectError(await read(receiptPath, other.cookie), 404, "RECEIPT_NOT_FOUND");
  const reread = await (await send(make(4, ask("J-Q2")))).json();
  assert.deepEqual(reread.current, saved.current);
  assert.deepEqual(reread.outcome.discovered, []);
  assert.equal(reread.outcome.turnsCharged, 0);

  const race = [make(4, ask("J-Q3")), make(4, ask("J-F1"))];
  const results = await Promise.all([send(race[0]), send(race[1], secondCookie)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
  const winner = results.findIndex(r => r.ok);
  await expectError(results[1 - winner], 409, "STALE_PROGRESS");
  await expectError(await read(viewPath + "/receipts/" + race[1 - winner].actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  const current = await get();
  assert.equal(current.state.turns, 10);
  assert.equal(current.state.transcript.length, 2);
  assert.deepEqual(await (await read(receiptPath, owner.cookie)).json(), { outcome: saved.outcome, current });
  assert.deepEqual(await (await send(first)).json(), { outcome: saved.outcome, current });
  await expectError(await send({ ...first, action: ask("J-Q3") }), 409, "ACTION_ID_REUSE");
  const opened = await (await send(make(5, { type: "read-evidence", evidenceId: "E3" }))).json();
  assert.equal(opened.outcome.turnsCharged, 0);
  assert.deepEqual(opened.current.state.evidence, current.state.evidence.map(e => e.id === "E3" ? { ...e, unread: false } : e));
  const attemptId = before.state.attemptId;
  query(`UPDATE readback.save_slots SET state=jsonb_set(state, '{turns}', '0') WHERE attempt_id='${attemptId}'`);
  const exhausted = await get();
  const rejected = make(6, ask("J-Q4"));
  await expectError(await send(rejected), 400, "INVALID_INPUT");
  await expectError(await read(viewPath + "/receipts/" + rejected.actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  assert.deepEqual((await (await send(make(6, ask("J-Q2")))).json()).current, exhausted);
});

test("an admission and its discovery commit once across concurrent sessions, rollback and retry", async t => {
  const owner = await account(t);
  const second = await post("/api/account/sign-in", { username: owner.username, password });
  const secondCookie = second.headers.get("set-cookie").split(";")[0];
  let revision = 0;
  const envelope = action => ({ caseId, actionId: randomUUID(), expectedRevision: revision, action });
  const send = (cmd, cookie = owner.cookie) => post("/api/progress", cmd, cookie);
  const get = () => read(viewPath, owner.cookie).then(r => r.json());
  const select = witnessId => ({ type: "select-witness", witnessId });
  const ask = (witnessId, questionId) => ({ type: "ask", witnessId, questionId });
  const confront = evidenceId => ({ type: "confront", witnessId: "nora", evidenceId });
  for (const action of [{ type: "open" }, { type: "enter-register" }, select("elias"), ask("elias", "E-Q2"),
    select("june"), ask("june", "J-Q2"), select("nora"), confront("E3")]) {
    const response = await send(envelope(action));
    assert.equal(response.status, 200);
    revision = (await response.json()).current.revision;
  }
  const before = await get();
  for (const bad of [confront("E5"), { ...confront("E3"), witnessId: "unknown" }, { ...confront("E4"), responseId: "forged" }]) {
    await expectError(await send(envelope(bad)), 400, "INVALID_INPUT");
  }
  const sent = envelope(confront("E4"));
  const receipt = viewPath + "/receipts/" + sent.actionId;
  const undoFailure = failReceipt(sent.actionId);
  try {
    await expectError(await send(sent), 503, "PROGRESS_UNAVAILABLE");
    assert.deepEqual(await get(), before);
    await expectError(await read(receipt, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  } finally { undoFailure(); }
  const results = await Promise.all([send(sent), send(sent, secondCookie)]);
  assert.deepEqual(results.map(r => r.headers.get("Readback-Receipt")).sort(), ["created", "replayed"]);
  const result = await results[0].json();
  assert.deepEqual(await results[1].json(), result);
  assert.deepEqual(await (await read(receipt, owner.cookie)).json(), result);
  assert.equal(result.outcome.turnsCharged, 1);
  assert.deepEqual(result.outcome.discovered, ["E5"]);
  const saved = result.current;
  assert.equal(saved.revision, before.revision + 1);
  assert.equal(saved.state.turns, 8);
  assert.equal(saved.state.transcript.length, 4);
  assert.equal(saved.state.phase, "register");
  assert.deepEqual(saved.state.evidence.filter(e => e.unread).map(e => e.id), ["E4", "E3", "E5"]);
  const privateState = JSON.parse(query(`SELECT state FROM readback.save_slots WHERE attempt_id = '${before.state.attemptId}'`));
  assert.ok(privateState.flags.includes("nora_confessed"));
  assert.equal(privateState.transcript.at(-1).responseId, "C-nora-E4-admission");
  assert.equal(JSON.stringify(saved).includes(privateState.transcript.at(-1).responseId), false);
  await expectError(await send(envelope(confront("E1"))), 409, "STALE_PROGRESS");
  revision = saved.revision;
  const repeat = await (await send(envelope(confront("E4")))).json();
  assert.equal(repeat.outcome.turnsCharged, 0);
  assert.deepEqual(repeat.outcome.discovered, []);
  assert.deepEqual(repeat.current, saved);
  const race = [envelope(confront("E1")), envelope(confront("E2"))];
  const contested = await Promise.all([send(race[0]), send(race[1], secondCookie)]);
  assert.deepEqual(contested.map(r => r.status).sort(), [200, 409]);
  const loser = contested.findIndex(r => !r.ok);
  await expectError(contested[loser], 409, "STALE_PROGRESS");
  await expectError(await read(viewPath + "/receipts/" + race[loser].actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  const latest = await get();
  assert.equal(latest.state.turns, 7);
  assert.equal(latest.state.transcript.length, 5);
  assert.deepEqual(await (await send(sent)).json(), { outcome: result.outcome, current: latest });
  revision = latest.revision;
  query(`UPDATE readback.save_slots SET state=jsonb_set(state, '{turns}', '0') WHERE attempt_id='${before.state.attemptId}'`);
  const exhausted = await get();
  await expectError(await send(envelope(confront("E5"))), 400, "INVALID_INPUT");
  assert.deepEqual((await (await send(envelope(confront("E4")))).json()).current, exhausted);
});

test("hint requests disclose one authored text, refresh only accepted activity and leave the owned slot and receipts intact", async t => {
  const owner = await account(t);
  const other = await account(t);
  const opened = await (await post("/api/progress", command(), owner.cookie)).json();
  const path = viewPath + "/attempts/" + opened.outcome.attemptId + "/hint";
  const send = (revision, cookie = owner.cookie) => post(path, { expectedRevision: revision }, cookie);
  await expectError(await send(1), 404, "RECORD_NOT_FOUND");
  const entered = await (await post("/api/progress", {
    ...command(), expectedRevision: 1, action: { type: "enter-register" },
  }, owner.cookie)).json();
  const revision = entered.current.revision;
  const session = sessionFixture(owner.cookie.split("=")[1]);
  session.age(60, 29);
  const initialClock = session.clock();
  const snapshot = () => query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE attempt_id = '${opened.outcome.attemptId}';
    SELECT to_jsonb(r) FROM readback.action_receipts r WHERE account_id = (SELECT id FROM readback.accounts WHERE username_key = '${owner.username}') ORDER BY action_id`);
  const before = snapshot();
  await expectError(await send(revision, other.cookie), 404, "RECORD_NOT_FOUND");
  await expectError(await send(revision, ""), 401, "SESSION_EXPIRED");
  await expectError(await post(path, { expectedRevision: revision }, owner.cookie, "https://other.invalid"), 403, "INVALID_ORIGIN");
  await expectError(await send(1), 409, "STALE_PROGRESS");
  await expectError(await post(path, { expectedRevision: revision, flags: ["nora_confessed"] }, owner.cookie), 400, "INVALID_INPUT");
  assert.equal((await read(path, owner.cookie)).status, 405);
  assert.deepEqual(session.clock(), initialClock);

  for (let i = 0; i < 2; i++) {
    const response = await send(revision);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.deepEqual(await response.json(), { hint: data.hint_rules.find(rule => rule.id === "H-landing").text });
  }
  const [issued, active] = session.clock();
  assert.equal(issued, initialClock[0]);
  assert.ok(Date.parse(active) > Date.parse(initialClock[1]));
  session.age(60, 31);
  const expired = session.clock();
  await expectError(await send(revision), 401, "SESSION_EXPIRED");
  assert.deepEqual(session.clock(), expired);
  assert.equal(snapshot(), before);
});

test("zero turns allow historical review and ordinary document reads while rejecting new exchanges", async t => {
  const { cookie } = await account(t);
  let revision = 0;
  const act = action => post("/api/progress", { ...command(), expectedRevision: revision, action }, cookie);
  async function accept(action) {
    const response = await act(action);
    assert.equal(response.status, 200);
    const { current } = await response.json();
    revision = current.revision;
    return current;
  }
  await accept({ type: "open" });
  const empty = await exhaustWithDeflection(accept);
  const { attemptId, transcript } = empty.state;
  const payment = empty.state.evidence.find(card => card.id === "E4");
  assert.equal(empty.state.turns, 0);
  assert.equal(empty.state.phase, "register");
  assert.equal(transcript.length, 12);
  const saved = transcript.find(row => row.witnessId === "nora" && row.evidenceId === "E4");
  assert.equal(saved.answer, data.confrontations.find(pair => pair.id === "C-nora-E4").responses[1].text);
  assert.deepEqual(payment.presentation, { cost: 0, previousLine: saved.line });
  assert.equal(transcript.at(-1).answer, data.confrontations.find(pair => pair.id === "C-nora-E3")
    .responses.find(response => response.id === "C-nora-E3-admission").text);
  assert.equal(empty.state.evidence.filter(card => card.id === "E5").length, 1);
  const snapshot = () => query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE attempt_id = '${attemptId}'`);
  const before = snapshot();
  const hint = await post(viewPath + "/attempts/" + attemptId + "/hint", { expectedRevision: revision }, cookie);
  assert.deepEqual(await hint.json(), { hint: data.hint_rules[0].text });
  assert.deepEqual(await accept({ type: "ask", witnessId: "nora", questionId: "N-Q1" }), empty);
  assert.deepEqual(await accept({ type: "confront", witnessId: "nora", evidenceId: "E3" }), empty);
  await expectError(await act({ type: "ask", witnessId: "nora", questionId: "N-Q4" }), 400, "INVALID_INPUT");
  assert.deepEqual(await accept({ type: "confront", witnessId: "nora", evidenceId: "E4" }), empty);
  await expectError(await act({ type: "confront", witnessId: "nora", evidenceId: "E5" }), 400, "INVALID_INPUT");
  assert.equal(snapshot(), before);
  assert.equal(payment.unread, true);
  const marked = await accept({ type: "read-evidence", evidenceId: "E4" });
  const expected = structuredClone(empty);
  expected.revision++;
  expected.state.evidence.find(card => card.id === "E4").unread = false;
  assert.deepEqual(marked, expected);
  assert.deepEqual(await accept({ type: "read-evidence", evidenceId: "E4" }), marked);
  assert.deepEqual(await (await read(viewPath, cookie)).json(), marked);
});

test("restart replaces only the active slot, keeps historical receipts and rolls back a failed replacement", async t => {
  const owner = await account(t);
  const other = await account(t);
  const second = await post("/api/account/sign-in", { username: owner.username, password });
  assert.equal(second.status, 200);
  const secondCookie = second.headers.get("set-cookie").split(";")[0];
  const send = (cmd, cookie = owner.cookie) => post("/api/progress", cmd, cookie);
  const make = (revision, action) => ({ ...command(), expectedRevision: revision, action });
  const restart = { type: "restart" };
  const lookup = (cmd, cookie = owner.cookie) => read(viewPath + "/receipts/" + cmd.actionId, cookie);
  const get = async () => (await read(viewPath, owner.cookie)).json();
  await expectError(await send(make(0, restart)), 400, "INVALID_INPUT");
  const opened = await (await send(command())).json();
  const foreign = await (await send(command(), other.cookie)).json();
  const { fixtureCase } = secondCase(t, opened.outcome.attemptId);
  const fixtureSnapshot = () => query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE case_id = '${fixtureCase}';
    SELECT to_jsonb(r) FROM readback.action_receipts r WHERE case_id = '${fixtureCase}'`);
  const fixtureBefore = fixtureSnapshot();
  await expectError(await send({ ...make(7, restart), caseId: fixtureCase }), 404, "RECORD_NOT_FOUND");
  assert.equal((await send(make(1, { type: "enter-register" }))).status, 200);
  assert.equal((await send(make(2, { type: "select-witness", witnessId: "june" }))).status, 200);
  const exchange = make(3, { type: "ask", witnessId: "june", questionId: "J-Q2" });
  const accepted = await (await send(exchange)).json();
  assert.deepEqual(accepted.outcome.discovered, ["E3"]);
  const replace = make(4, restart);
  await expectError(await send({ ...replace, action: { ...restart, attemptId: foreign.outcome.attemptId } }), 400, "INVALID_INPUT");
  const restore = failReceipt(replace.actionId);
  try {
    await expectError(await send(replace), 503, "PROGRESS_UNAVAILABLE");
    assert.deepEqual(await get(), accepted.current);
    await expectError(await lookup(replace), 404, "RECEIPT_NOT_FOUND");
  } finally { restore(); }

  const duplicates = await Promise.all([send(replace), send(replace, secondCookie)]);
  assert.deepEqual(duplicates.map(r => r.headers.get("Readback-Receipt")).sort(), ["created", "replayed"]);
  const replacement = await duplicates[0].json();
  assert.deepEqual(await duplicates[1].json(), replacement);
  const attemptId = replacement.outcome.attemptId;
  assert.notEqual(attemptId, opened.outcome.attemptId);
  assert.deepEqual(replacement, {
    outcome: { actionId: replace.actionId, attemptId, revision: 5, turnsCharged: 0, discovered: [] },
    current: { caseId, revision: 5, state: { ...opened.current.state, attemptId } },
  });
  assert.deepEqual(JSON.parse(query(`SELECT state FROM readback.save_slots WHERE attempt_id = '${attemptId}'`)),
    { phase: "briefing", turns: 12, collected: data.initial_evidence, transcript: [] });
  await expectError(await post(viewPath + "/attempts/" + opened.outcome.attemptId + "/resume", {}, owner.cookie), 404, "RECORD_NOT_FOUND");
  // Even a restart receipt can refer to a superseded attempt.
  const latest = await (await send(make(5, restart))).json();
  assert.equal(latest.current.revision, 6);
  assert.notEqual(latest.outcome.attemptId, attemptId);
  for (const [cmd, outcome] of [[exchange, accepted.outcome], [replace, replacement.outcome]]) {
    const expected = { outcome, current: latest.current };
    assert.deepEqual(await (await lookup(cmd)).json(), expected);
    const retry = await send(cmd);
    assert.equal(retry.headers.get("Readback-Receipt"), "replayed");
    assert.deepEqual(await retry.json(), expected);
    await expectError(await lookup(cmd, other.cookie), 404, "RECEIPT_NOT_FOUND");
    await expectError(await lookup(cmd, ""), 401, "SESSION_EXPIRED");
  }
  assert.deepEqual(await get(), latest.current);
  assert.deepEqual(await (await read(viewPath, other.cookie)).json(), foreign.current);
  assert.equal(fixtureSnapshot(), fixtureBefore);
});

test("an exchange and restart competing at one revision commit exactly one change", async t => {
  const owner = await account(t);
  const second = await post("/api/account/sign-in", { username: owner.username, password });
  assert.equal(second.status, 200);
  const secondCookie = second.headers.get("set-cookie").split(";")[0];
  const make = (revision, action) => ({ ...command(), expectedRevision: revision, action });
  const send = (cmd, cookie = owner.cookie) => post("/api/progress", cmd, cookie);
  const opened = await (await send(command())).json();
  assert.equal((await send(make(1, { type: "enter-register" }))).status, 200);
  assert.equal((await send(make(2, { type: "select-witness", witnessId: "june" }))).status, 200);
  const race = [make(3, { type: "ask", witnessId: "june", questionId: "J-Q2" }), make(3, { type: "restart" })];
  const results = await Promise.all([send(race[0]), send(race[1], secondCookie)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
  const winner = results.findIndex(r => r.ok);
  await expectError(results[1 - winner], 409, "STALE_PROGRESS");
  await expectError(await read(viewPath + "/receipts/" + race[1 - winner].actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  const saved = await results[winner].json();
  assert.deepEqual(await (await read(viewPath, owner.cookie)).json(), saved.current);
  assert.equal(saved.current.revision, 4);
  if (winner === 0) {
    assert.equal(saved.current.state.attemptId, opened.outcome.attemptId);
    assert.equal(saved.current.state.turns, 11);
    assert.equal(saved.current.state.transcript.length, 1);
    assert.deepEqual(saved.outcome.discovered, ["E3"]);
  } else {
    assert.notEqual(saved.current.state.attemptId, opened.outcome.attemptId);
    assert.deepEqual(saved.current.state, { ...opened.current.state, attemptId: saved.outcome.attemptId });
  }
});


test("accusation validates the owned register, rolls back on receipt failure and closes it exactly once", async t => {
  const owner = await account(t);
  const other = await account(t);
  const make = (revision, action) => ({ ...command(), expectedRevision: revision, action });
  const send = (cmd, cookie = owner.cookie) => post("/api/progress", cmd, cookie);
  const accusation = { type: "accuse", witnessId: "june", evidenceIds: [] };
  const opened = await (await send(command())).json();
  await expectError(await send(make(1, accusation)), 400, "INVALID_INPUT");
  const register = await (await send(make(1, { type: "enter-register" }))).json();
  for (const fields of [{ witnessId: "none" }, { evidenceIds: ["E1", "E1"] }, { evidenceIds: ["E3"] },
    { evidenceIds: ["E1", "E2", "E3", "E4"] }, { evidenceIds: "E1" }, { readEvidenceIds: ["E3"] },
    { readEvidenceIds: "E1" }, { attemptId: opened.outcome.attemptId }]) {
    await expectError(await send(make(2, { ...accusation, ...fields })), 400, "INVALID_INPUT");
  }
  const original = make(2, accusation);
  await expectError(await send(original, other.cookie), 409, "STALE_PROGRESS");
  const receipt = viewPath + "/receipts/" + original.actionId;
  const row = () => JSON.parse(query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE attempt_id = '${opened.outcome.attemptId}'`));
  const before = row();
  const restore = failReceipt(original.actionId);
  try {
    await expectError(await send(original), 503, "PROGRESS_UNAVAILABLE");
    assert.deepEqual(row(), before);
    await expectError(await read(receipt, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  } finally { restore(); }
  const responses = await Promise.all([send(original), send(original)]);
  assert.deepEqual(responses.map(r => r.headers.get("Readback-Receipt")).sort(), ["created", "replayed"]);
  const result = await responses[0].json();
  assert.deepEqual(result, {
    outcome: { ...register.outcome, actionId: original.actionId, revision: 3, verdict: "wrong-culprit" },
    current: { caseId, revision: 3, state: { phase: "complete" } },
  });
  assert.deepEqual(await responses[1].json(), result);
  assert.deepEqual(await (await read(receipt, owner.cookie)).json(), result);
  await expectError(await read(receipt, other.cookie), 404, "RECEIPT_NOT_FOUND");
  const lateKey = randomUUID();
  const legacyRetry = await post("/api/progress", original, owner.cookie, origin, { "Readback-Review-Key": lateKey });
  assert.deepEqual(await legacyRetry.json(), result);
  await expectError(await post(viewPath + "/attempts/" + before.attempt_id + "/review",
    { operation: "open", key: lateKey }, owner.cookie), 404, "RECORD_NOT_FOUND");
  const closed = row();
  assert.equal(closed.completed_attempt_id, before.attempt_id);
  assert.deepEqual(closed.state, { ...before.state, phase: "complete", verdict: "wrong-culprit", submission: { witnessId: "june", evidenceIds: [] } });
  for (const action of [accusation, { type: "restart" }, { type: "ask", witnessId: "june", questionId: "J-Q2" },
    { type: "confront", witnessId: "june", evidenceId: "E1" }]) {
    await expectError(await send(make(3, action)), 400, "INVALID_INPUT");
  }
  await expectError(await send({ ...original, action: { ...accusation, witnessId: "nora" } }), 409, "ACTION_ID_REUSE");
  await expectError(await post(viewPath + "/attempts/" + before.attempt_id + "/resume", {}, owner.cookie), 404, "RECORD_NOT_FOUND");
  assert.deepEqual(row(), closed);
});

test("accusation and restart across signed-in sessions at the same revision have only one winner", async t => {
  const owner = await account(t);
  const second = await post("/api/account/sign-in", { username: owner.username, password });
  assert.equal(second.status, 200);
  const cookie = second.headers.get("set-cookie").split(";")[0];
  const send = (cmd, session = owner.cookie) => post("/api/progress", cmd, session);
  await send(command());
  const before = await (await send({ ...command(), expectedRevision: 1, action: { type: "enter-register" } })).json();
  const commands = [{ type: "accuse", witnessId: "nora", evidenceIds: [] }, { type: "restart" }]
    .map(action => ({ ...command(), expectedRevision: 2, action }));
  const results = await Promise.all([send(commands[0]), send(commands[1], cookie)]);
  const winner = results.findIndex(r => r.ok);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
  await expectError(results[1 - winner], 409, "STALE_PROGRESS");
  await expectError(await read(viewPath + "/receipts/" + commands[1 - winner].actionId, cookie), 404, "RECEIPT_NOT_FOUND");
  const result = await results[winner].json();
  assert.deepEqual(await (await read(viewPath, cookie)).json(), result.current);
  assert.equal(result.current.revision, 3);
  if (winner === 0) {
    assert.equal(result.current.state.phase, "complete");
    assert.equal(result.outcome.verdict, "insufficient-proof");
    assert.equal(result.outcome.attemptId, before.outcome.attemptId);
  } else {
    assert.equal(result.current.state.phase, "briefing");
    assert.notEqual(result.outcome.attemptId, before.outcome.attemptId);
  }
});


test("review is confined to the current completion, original page key, owner and live session", async t => {
  const owner = await account(t);
  const other = await account(t);
  const second = await post("/api/account/sign-in", { username: owner.username, password });
  const secondSession = second.headers.get("set-cookie").split(";")[0];
  await post("/api/progress", command(), owner.cookie);
  const register = await (await post("/api/progress", { ...command(), expectedRevision: 1,
    action: { type: "enter-register" } }, owner.cookie)).json();
  const attempt = register.outcome.attemptId;
  const path = viewPath + "/attempts/" + attempt + "/review";
  const key = randomUUID();
  const sent = { ...command(), expectedRevision: 2, action: { type: "accuse", witnessId: "elias", evidenceIds: [] } };
  const confirm = (pageKey, cookie = owner.cookie) => post("/api/progress", sent, cookie, origin, { "Readback-Review-Key": pageKey });
  const access = (operation, pageKey = key, cookie = owner.cookie) => post(path, { operation, key: pageKey }, cookie);
  await expectError(await access("open"), 404, "RECORD_NOT_FOUND");
  const result = await (await confirm(key)).json();
  const snapshot = () => query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE attempt_id = '${attempt}';
    SELECT to_jsonb(r) FROM readback.action_receipts r WHERE action_id = '${sent.actionId}'`);
  const before = snapshot();
  const receipt = viewPath + "/receipts/" + sent.actionId;
  assert.deepEqual(await (await read(receipt, owner.cookie)).json(), result);
  const anotherKey = randomUUID();
  assert.deepEqual(await (await confirm(anotherKey, secondSession)).json(), result);
  await expectError(await access("open", anotherKey, secondSession), 404, "RECORD_NOT_FOUND");
  for (const credential of [sent.actionId, attempt, anotherKey]) {
    await expectError(await access("open", credential), 404, "RECORD_NOT_FOUND");
  }
  await expectError(await access("open", key, other.cookie), 404, "RECORD_NOT_FOUND");
  await expectError(await access("open", key, secondSession), 404, "RECORD_NOT_FOUND");
  await expectError(await access("open", key, ""), 401, "SESSION_EXPIRED");
  await expectError(await post(path, { operation: "open", key }, owner.cookie, "https://other.invalid"), 403, "INVALID_ORIGIN");
  await expectError(await access(["open"]), 400, "INVALID_INPUT");
  await expectError(await access("reveal"), 404, "RECORD_NOT_FOUND");
  const { review } = await (await access("open")).json();
  assert.deepEqual(review.submission, { witnessId: "elias", evidenceIds: [] });
  assert.deepEqual(review.transcript, []);
  assert.deepEqual(await (await access("reveal")).json(), { solution: {
    culprit: data.characters.find(person => person.id === data.culprit_id).name,
    proof: data.required_proof.map(id => data.evidence.find(card => card.id === id).title), explanation: data.solution_text,
  } });
  assert.equal(snapshot(), before);
  const clock = sessionFixture(owner.cookie.split("=")[1]);
  clock.age(50, 31);
  await expectError(await access("reveal"), 401, "SESSION_EXPIRED");
  clock.age(50, 1);
  const replacement = await post("/api/progress", { ...command(), expectedRevision: result.current.revision,
    action: { type: "replay" } }, owner.cookie);
  assert.equal(replacement.status, 200);
  const { current } = await replacement.json();
  assert.deepEqual(await (await read(receipt, owner.cookie)).json(), { outcome: result.outcome, current });
  await expectError(await access("open"), 404, "RECORD_NOT_FOUND");
  await expectError(await access("reveal"), 404, "RECORD_NOT_FOUND");
});

test("with identical collected proof, the submitted documents alone distinguish success from insufficient proof", async t => {
  for (const [evidenceIds, verdict] of [[["E5", "E3", "E4"], "fully-proved"], [["E4", "E1", "E3"], "insufficient-proof"]]) {
    const owner = await account(t);
    let revision = 0;
    async function accept(action) {
      const cmd = { ...command(), expectedRevision: revision, action };
      const response = await post("/api/progress", cmd, owner.cookie);
      assert.equal(response.status, 200);
      const result = await response.json();
      revision = result.current.revision;
      return result;
    }
    for (const action of [{ type: "open" }, { type: "enter-register" },
      { type: "select-witness", witnessId: "elias" }, { type: "ask", witnessId: "elias", questionId: "E-Q2" },
      { type: "select-witness", witnessId: "june" }, { type: "ask", witnessId: "june", questionId: "J-Q2" },
      { type: "select-witness", witnessId: "nora" }, { type: "confront", witnessId: "nora", evidenceId: "E3" },
      { type: "confront", witnessId: "nora", evidenceId: "E4" }]) await accept(action);
    const result = await accept({ type: "accuse", witnessId: "nora", evidenceIds });
    assert.deepEqual(result.current, { caseId, revision: 10, state: { phase: "complete" } });
    assert.deepEqual(result.outcome, { actionId: result.outcome.actionId, attemptId: result.outcome.attemptId,
      revision: 10, verdict, turnsCharged: 0, discovered: [] });
    assert.deepEqual(await (await read(viewPath + "/receipts/" + result.outcome.actionId, owner.cookie)).json(), result);
    const replay = await accept({ type: "replay" });
    assert.equal(replay.current.state.phase, "briefing");
    assert.equal(replay.current.state.turns, data.starting_turns);
    assert.deepEqual(replay.current.state.transcript, []);
    assert.deepEqual(replay.current.state.evidence.map(card => card.id), data.initial_evidence);
  }
});

test("replay atomically replaces only the owned completion and keeps the latest terminal record", async t => {
  const owner = await account(t);
  const other = await account(t);
  const login = await post("/api/account/sign-in", { username: owner.username, password });
  assert.equal(login.status, 200);
  const session = login.headers.get("set-cookie").split(";")[0];
  const make = (revision, action) => ({ ...command(), expectedRevision: revision, action });
  const send = (cmd, cookie = owner.cookie) => post("/api/progress", cmd, cookie);
  const replay = { type: "replay" };
  await expectError(await send(make(0, replay)), 400, "INVALID_INPUT");
  const opened = await (await send(command())).json();
  const foreign = await (await send(command(), other.cookie)).json();
  const { fixtureCase } = secondCase(t, opened.outcome.attemptId);
  const isolated = () => query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE case_id = '${fixtureCase}' OR attempt_id = '${foreign.outcome.attemptId}' ORDER BY case_id;
    SELECT to_jsonb(r) FROM readback.action_receipts r WHERE case_id = '${fixtureCase}' OR action_id = '${foreign.outcome.actionId}' ORDER BY case_id`);
  const untouched = isolated();
  await expectError(await send(make(1, replay)), 400, "INVALID_INPUT");
  await send(make(1, { type: "enter-register" }));
  await expectError(await send(make(2, replay)), 400, "INVALID_INPUT");
  await send(make(2, { type: "select-witness", witnessId: "june" }));
  await send(make(3, { type: "ask", witnessId: "june", questionId: "J-Q2" }));
  const accusation = make(4, { type: "accuse", witnessId: "june", evidenceIds: ["E3"] });
  const key = randomUUID();
  const completed = await (await post("/api/progress", accusation, owner.cookie, origin, { "Readback-Review-Key": key })).json();
  assert.equal(completed.outcome.verdict, "wrong-culprit");
  const row = () => JSON.parse(query(`SELECT to_jsonb(s) FROM readback.save_slots s WHERE account_id =
    (SELECT id FROM readback.accounts WHERE username_key = '${owner.username}') AND case_id = '${caseId}'`));
  // A completed attempt remains pinned to its original version in the replay snapshot.
  query(`UPDATE readback.save_slots SET case_version = '1.2' WHERE attempt_id = '${opened.outcome.attemptId}'`);
  const terminal = row();
  const oldReview = viewPath + "/attempts/" + terminal.attempt_id + "/review";
  const review = await post(oldReview, { operation: "open", key }, owner.cookie);
  assert.equal(review.status, 200);
  assert.deepEqual((await review.json()).review.submission, terminal.state.submission);
  assert.deepEqual(row(), terminal);
  const original = make(5, replay);
  await expectError(await send({ ...original, caseId: fixtureCase }), 404, "RECORD_NOT_FOUND");
  await expectError(await send(original, other.cookie), 409, "STALE_PROGRESS");
  await expectError(await send({ ...original, action: { ...replay, attemptId: foreign.outcome.attemptId } }), 400, "INVALID_INPUT");

  const restore = failReceipt(original.actionId);
  try {
    await expectError(await send(original), 503, "PROGRESS_UNAVAILABLE");
    assert.deepEqual(row(), terminal);
    await expectError(await read(viewPath + "/receipts/" + original.actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  } finally { restore(); }

  const competing = make(5, replay);
  const commands = [original, competing];
  const results = await Promise.all([send(original), send(competing, session)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
  const winner = results.findIndex(r => r.ok);
  await expectError(results[1 - winner], 409, "STALE_PROGRESS");
  await expectError(await read(viewPath + "/receipts/" + commands[1 - winner].actionId, owner.cookie), 404, "RECEIPT_NOT_FOUND");
  const replacement = await results[winner].json();
  const attemptId = replacement.outcome.attemptId;
  assert.notEqual(attemptId, opened.outcome.attemptId);
  assert.deepEqual(replacement, {
    outcome: { actionId: commands[winner].actionId, attemptId, revision: 6, turnsCharged: 0, discovered: [] },
    current: { caseId, revision: 6, state: { ...opened.current.state, attemptId } },
  });
  const fresh = row();
  assert.equal(fresh.completed_attempt_id, terminal.attempt_id);
  assert.deepEqual(fresh.completed_snapshot, { revision: 5, caseVersion: terminal.case_version, state: terminal.state });
  assert.deepEqual(fresh.state, { phase: "briefing", turns: 12, collected: data.initial_evidence, transcript: [] });
  const duplicate = await send(commands[winner], session);
  assert.equal(duplicate.headers.get("Readback-Receipt"), "replayed");
  assert.deepEqual(await duplicate.json(), replacement);
  const historical = { outcome: completed.outcome, current: replacement.current };
  assert.deepEqual(await (await send(accusation)).json(), historical);
  assert.deepEqual(await (await read(viewPath + "/receipts/" + accusation.actionId, owner.cookie)).json(), historical);
  await expectError(await read(viewPath + "/receipts/" + accusation.actionId, other.cookie), 404, "RECEIPT_NOT_FOUND");
  await expectError(await send({ ...accusation, actionId: randomUUID() }), 409, "STALE_PROGRESS");
  await expectError(await send({ ...commands[winner], expectedRevision: 6 }), 409, "ACTION_ID_REUSE");
  assert.deepEqual(row(), fresh);

  await send(make(6, { type: "restart" }));
  assert.deepEqual(row().completed_snapshot, fresh.completed_snapshot);
  const register = await (await send(make(7, { type: "enter-register" }))).json();
  const next = await (await send(make(8, { type: "accuse", witnessId: "nora", evidenceIds: [] }))).json();
  assert.equal(next.outcome.attemptId, register.outcome.attemptId);
  const latest = row();
  assert.equal(latest.completed_attempt_id, next.outcome.attemptId);
  assert.equal(latest.completed_snapshot, null);
  assert.equal(latest.state.verdict, "insufficient-proof");
  assert.equal(isolated(), untouched);
});
