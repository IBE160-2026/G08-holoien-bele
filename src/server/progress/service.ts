import "server-only";
import { randomUUID } from "node:crypto";
import type { JSONValue, TransactionSql } from "postgres";
import { currentCaseVersion } from "@/server/cases/north-quay";
import { database } from "@/server/db/client";
import { NORTH_QUAY_CASE, type ActionOutcome, type PlayerView, type ProgressError, type ProgressResponse } from "@/shared/progress";
import { openBriefing, playerState, registerHint, transition, type InvestigationSave } from "./investigation";

export class ProgressFailure extends Error {
  constructor(readonly code: ProgressError["code"], message: string) { super(message); }
}

export function requireCase(caseId: string) {
  if (caseId !== NORTH_QUAY_CASE) throw new ProgressFailure("RECORD_NOT_FOUND", "Case file unavailable.");
}

export function validActionId(id: unknown): id is string {
  return typeof id === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id);
}

interface CommandInput {
  caseId: string;
  actionId: string;
  expectedRevision: number;
  action: { type: string; [key: string]: JSONValue };
}

export function parseCommand(input: unknown): CommandInput {
  const invalid = () => new ProgressFailure("INVALID_INPUT", "Invalid case command.");
  if (!input || typeof input !== "object" || Array.isArray(input)) throw invalid();
  const { caseId, actionId, expectedRevision, action } = input as Partial<CommandInput>;
  if (Object.keys(input).length !== 4 || typeof caseId !== "string" || !validActionId(actionId)
    || typeof expectedRevision !== "number" || !Number.isSafeInteger(expectedRevision) || expectedRevision < 0
    || !action || typeof action !== "object" || Array.isArray(action) || typeof action.type !== "string") throw invalid();
  return { caseId, actionId, expectedRevision, action };
}

type Slot = { revision: number; attempt_id: string; completed_attempt_id: string | null; case_version: string; state: InvestigationSave };
type ReadClient = TransactionSql | ReturnType<typeof database>;

async function readSlot(sql: ReadClient, owner: string, caseId: string) {
  requireCase(caseId);
  const [slot] = await sql<Slot[]>`
    SELECT revision, attempt_id, completed_attempt_id, case_version, state FROM readback.save_slots
    WHERE account_id = ${owner} AND case_id = ${caseId}`;
  if (slot?.case_version === "1.2" && slot.state.phase !== "complete") {
    slot.case_version = currentCaseVersion;
    const state = slot.state;
    if (state.phase === "register") {
      const presented = state.transcript.filter(entry => entry.witnessId === "nora").map(entry => entry.evidenceId);
      if (presented.includes("E4")) {
        state.flags.push("nora_payments_presented");
        // Both presentations could already be spent on v1.2 without unlocking the admission.
        if (presented.includes("E3") && !state.collected.includes("E5")) {
          state.flags.push("nora_confessed");
          state.collected.push("E5");
          state.unread.push("E5");
        }
      }
    }
  }
  return slot;
}

function view(caseId: string, slot?: Slot): PlayerView {
  if (slot?.state.phase === "complete" && slot.completed_attempt_id !== slot.attempt_id) throw new Error("Invalid completion pointer");
  return slot
    ? { caseId, revision: slot.revision, state: playerState(slot.attempt_id, slot.case_version, slot.state) }
    : { caseId, revision: 0, state: { phase: "unopened" } };
}

export async function currentView(sql: ReadClient, owner: string, caseId: string): Promise<PlayerView> {
  return view(caseId, await readSlot(sql, owner, caseId));
}

export async function hintForAttempt(tx: TransactionSql, owner: string, caseId: string, attemptId: string, revision: number) {
  const slot = await readSlot(tx, owner, caseId);
  if (!slot || slot.attempt_id !== attemptId || slot.state.phase !== "register") {
    throw new ProgressFailure("RECORD_NOT_FOUND", "Case file unavailable.");
  }
  if (slot.revision !== revision) throw new ProgressFailure("STALE_PROGRESS", "Case progress changed. Refresh your view.");
  return { hint: registerHint(slot.case_version, slot.state) };
}

export async function receiptView(tx: TransactionSql, owner: string, caseId: string, actionId: string): Promise<ProgressResponse> {
  requireCase(caseId);
  if (!validActionId(actionId)) throw new ProgressFailure("INVALID_INPUT", "Invalid action ID.");
  const [receipt] = await tx<{ outcome: ActionOutcome }[]>`
    SELECT outcome FROM readback.action_receipts
    WHERE account_id = ${owner} AND case_id = ${caseId} AND action_id = ${actionId}`;
  if (!receipt) throw new ProgressFailure("RECEIPT_NOT_FOUND", "No receipt was found for this action.");
  return { outcome: receipt.outcome, current: await currentView(tx, owner, caseId) };
}

export async function applyCommand(tx: TransactionSql, owner: string, command: CommandInput): Promise<{ result: ProgressResponse; replayed: boolean }> {
  const { caseId, actionId, expectedRevision, action } = command;
  requireCase(caseId);
  // Lock the logical slot even before its first row exists. Independent sessions
  // for the same owner and case must agree on the winner of revision zero.
  await tx`SELECT pg_advisory_xact_lock(hashtext(${owner}), hashtext(${caseId}))`;
  const [receipt] = await tx<{ matches: boolean; outcome: ActionOutcome }[]>`
    SELECT expected_revision = ${expectedRevision}::bigint AND action = ${tx.json(action)} AS matches, outcome
    FROM readback.action_receipts WHERE account_id = ${owner} AND case_id = ${caseId} AND action_id = ${actionId}`;
  if (receipt && !receipt.matches) throw new ProgressFailure("ACTION_ID_REUSE", "This action ID has already been used with different input.");
  const slot = await readSlot(tx, owner, caseId);
  if (receipt) return { result: { outcome: receipt.outcome, current: view(caseId, slot) }, replayed: true };
  const revisionBefore = slot?.revision ?? 0;
  if (revisionBefore !== expectedRevision) throw new ProgressFailure("STALE_PROGRESS", "Case progress changed. Refresh your view.");

  const version = action.type === "replay" ? currentCaseVersion : slot?.case_version ?? currentCaseVersion;
  const state = slot ? transition(version, slot.state, action)
    : action.type === "open" && Object.keys(action).length === 1 ? openBriefing() : null;
  if (!state) throw new ProgressFailure("INVALID_INPUT", "This action is unavailable.");
  const freshAttempt = !slot || action.type === "restart" || action.type === "replay";
  const attemptId = freshAttempt ? randomUUID() : slot.attempt_id;
  const revision = state === slot?.state ? revisionBefore : revisionBefore + 1;
  if (!slot) {
    await tx`INSERT INTO readback.save_slots (account_id, case_id, revision, attempt_id, case_version, state)
      VALUES (${owner}, ${caseId}, ${revision}, ${attemptId}, ${version}, ${tx.json(state)})`;
  } else if (revision !== revisionBefore) {
    // During replay the active state replaces the terminal state. Keep the latter
    // behind the latest-completed pointer until a new verdict takes its place.
    await tx`UPDATE readback.save_slots SET revision = ${revision}, attempt_id = ${attemptId}, case_version = ${version}, state = ${tx.json(state)},
      completed_snapshot = CASE
        WHEN state->>'phase' = 'complete' THEN jsonb_build_object('revision', revision, 'caseVersion', case_version, 'state', state)
        WHEN ${state.phase} = 'complete' THEN NULL
        ELSE completed_snapshot END,
      completed_attempt_id = ${state.phase === "complete" ? attemptId : slot.completed_attempt_id}
      WHERE account_id = ${owner} AND case_id = ${caseId}`;
  }
  const outcome: ActionOutcome = { actionId, attemptId, revision,
    turnsCharged: !freshAttempt && state.turns < slot.state.turns ? 1 : 0,
    discovered: !freshAttempt ? state.collected.filter(id => !slot.state.collected.includes(id)) : [],
  };
  if (state.phase === "complete") outcome.verdict = state.verdict;
  await tx`INSERT INTO readback.action_receipts (account_id, case_id, action_id, expected_revision, action, outcome)
    VALUES (${owner}, ${caseId}, ${actionId}, ${expectedRevision}, ${tx.json(action)}, ${tx.json({ ...outcome })})`;
  return { result: { outcome, current: { caseId, revision, state: playerState(attemptId, version, state) } }, replayed: false };
}
