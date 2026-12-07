import "server-only";
import { createHash } from "node:crypto";
import type { TransactionSql } from "postgres";
import type { ActionOutcome } from "@/shared/progress";
import { caseSolution, submissionReview, type InvestigationSave } from "./investigation";
import { ProgressFailure, requireCase, validActionId } from "./service";

function digest(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export async function bindReview(tx: TransactionSql, session: string, caseId: string, outcome: ActionOutcome, key: string) {
  // Only the transaction creating a verdict can bind its page's ephemeral key.
  await tx`INSERT INTO readback.submission_reviews (session_digest, case_id, attempt_id, revision, key_digest)
    VALUES (${session}, ${caseId}, ${outcome.attemptId}, ${outcome.revision}, ${digest(key)})
    ON CONFLICT (session_digest, case_id) DO UPDATE SET attempt_id = EXCLUDED.attempt_id,
      revision = EXCLUDED.revision, key_digest = EXCLUDED.key_digest, opened = false`;
}

export async function accessReview(tx: TransactionSql, owner: string, session: string, caseId: string, attemptId: string,
  input: { operation?: unknown; key?: unknown } | null) {
  requireCase(caseId);
  const unavailable = () => new ProgressFailure("RECORD_NOT_FOUND", "Submission review unavailable.");
  if (!validActionId(attemptId) || !validActionId(input?.key)) throw unavailable();
  const { operation, key } = input;
  if (Object.keys(input).length !== 2 || typeof operation !== "string" || !["open", "reveal", "leave"].includes(operation)) {
    throw new ProgressFailure("INVALID_INPUT", "Invalid review request.");
  }
  if (operation === "leave") {
    await tx`DELETE FROM readback.submission_reviews WHERE session_digest = ${session} AND case_id = ${caseId}
      AND attempt_id = ${attemptId} AND key_digest = ${digest(key)}`;
    return { closed: true };
  }
  const [slot] = await tx<{ opened: boolean; state: InvestigationSave; case_version: string }[]>`
    SELECT r.opened, s.state, s.case_version FROM readback.submission_reviews r
    JOIN readback.save_slots s ON s.account_id = ${owner} AND s.case_id = r.case_id
      AND s.attempt_id = r.attempt_id AND s.completed_attempt_id = r.attempt_id AND s.revision = r.revision
    WHERE r.session_digest = ${session} AND r.case_id = ${caseId} AND r.attempt_id = ${attemptId}
      AND r.key_digest = ${digest(key)} FOR SHARE OF s`;
  if (!slot || slot.state.phase !== "complete") throw unavailable();
  if (operation === "reveal") {
    if (!slot.opened) throw unavailable();
    return { solution: caseSolution(slot.case_version) };
  }
  await tx`UPDATE readback.submission_reviews SET opened = true WHERE session_digest = ${session} AND case_id = ${caseId}`;
  return { review: submissionReview(slot.case_version, slot.state) };
}
