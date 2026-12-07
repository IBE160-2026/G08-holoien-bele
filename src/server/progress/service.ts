import "server-only";
import { randomUUID } from "node:crypto";
import type { JSONValue, TransactionSql } from "postgres";
import { northQuayCase } from "@/server/cases/north-quay";
import { database } from "@/server/db/client";
import { NORTH_QUAY_CASE, type ActionOutcome, type PlayerView, type ProgressError, type ProgressResponse } from "@/shared/progress";
import { briefingView, openBriefing, type BriefingSave } from "./briefing";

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

type Slot = { revision: number; attempt_id: string; case_version: string; state: BriefingSave };
type ReadClient = TransactionSql | ReturnType<typeof database>;

export async function currentView(sql: ReadClient, owner: string, caseId: string): Promise<PlayerView> {
  requireCase(caseId);
  const [slot] = await sql<Slot[]>`
    SELECT revision, attempt_id, case_version, state FROM readback.save_slots
    WHERE account_id = ${owner} AND case_id = ${caseId}`;
  return slot
    ? { caseId, revision: slot.revision, state: briefingView(slot.attempt_id, slot.case_version, slot.state) }
    : { caseId, revision: 0, state: { phase: "unopened" } };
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

export async function applyCommand(tx: TransactionSql, owner: string, command: CommandInput): Promise<ProgressResponse> {
  const { caseId, actionId, expectedRevision, action } = command;
  requireCase(caseId);
  // Lock the logical slot even before its first row exists. Independent sessions
  // for the same owner and case must agree on the winner of revision zero.
  await tx`SELECT pg_advisory_xact_lock(hashtext(${owner}), hashtext(${caseId}))`;
  const [receipt] = await tx<{ matches: boolean; outcome: ActionOutcome }[]>`
    SELECT expected_revision = ${expectedRevision}::bigint AND action = ${tx.json(action)} AS matches, outcome
    FROM readback.action_receipts WHERE account_id = ${owner} AND case_id = ${caseId} AND action_id = ${actionId}`;
  if (receipt && !receipt.matches) throw new ProgressFailure("ACTION_ID_REUSE", "This action ID has already been used with different input.");
  const current = await currentView(tx, owner, caseId);
  if (receipt) return { outcome: receipt.outcome, current };
  if (current.revision !== expectedRevision) throw new ProgressFailure("STALE_PROGRESS", "Case progress changed. Refresh your view.");
  if (action.type !== "open" || Object.keys(action).length !== 1 || current.state.phase !== "unopened") {
    throw new ProgressFailure("INVALID_INPUT", "This action is unavailable.");
  }

  const attemptId = randomUUID();
  const version = northQuayCase().version;
  const state = openBriefing();
  const revision = current.revision + 1;
  await tx`INSERT INTO readback.save_slots (account_id, case_id, revision, attempt_id, case_version, state)
    VALUES (${owner}, ${caseId}, ${revision}, ${attemptId}, ${version}, ${tx.json({ ...state })})`;
  const outcome: ActionOutcome = { actionId, attemptId, revision, turnsCharged: 0, discovered: [] };
  await tx`INSERT INTO readback.action_receipts (account_id, case_id, action_id, expected_revision, action, outcome)
    VALUES (${owner}, ${caseId}, ${actionId}, ${expectedRevision}, ${tx.json(action)}, ${tx.json({ ...outcome })})`;
  return { outcome, current: { caseId, revision, state: briefingView(attemptId, version, state) } };
}
