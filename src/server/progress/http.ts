import "server-only";
import type { NextRequest } from "next/server";
import type { TransactionSql } from "postgres";
import { isSameOrigin } from "@/server/accounts/origin";
import { runSessionAction, sessionAccount, sessionCookie } from "@/server/accounts/session";
import { database } from "@/server/db/client";
import { errorStatuses } from "@/shared/progress";
import { expiredSessionMessage } from "@/shared/session";
import { bindReview } from "./review";
import { applyCommand, parseCommand, ProgressFailure, validActionId } from "./service";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const expired = () => json({ code: "SESSION_EXPIRED", message: expiredSessionMessage }, 401);

export function progressFailure(error: unknown) {
  if (error instanceof ProgressFailure) return json({ code: error.code, message: error.message }, errorStatuses[error.code]);
  console.error("Case progress transaction failed", error instanceof Error ? error.name : "Unknown error");
  return json({ code: "PROGRESS_UNAVAILABLE", message: "Case progress is temporarily unavailable." }, 503);
}

export async function mutateProgress(request: NextRequest) {
  if (!isSameOrigin(request)) return json({ code: "INVALID_ORIGIN" }, 403);
  try {
    const command = parseCommand(await request.json().catch(() => null));
    const key = request.headers.get("Readback-Review-Key");
    if (key !== null && (command.action.type !== "accuse" || !validActionId(key) || key === command.actionId)) {
      throw new ProgressFailure("INVALID_INPUT", "Invalid submission review key.");
    }
    const result = await runSessionAction(request.cookies.get(sessionCookie)?.value, async (tx, owner, session) => {
      const saved = await applyCommand(tx, owner.id, command);
      if (key && saved.result.outcome.verdict && !saved.replayed) {
        await bindReview(tx, session, command.caseId, saved.result.outcome, key);
      }
      return saved;
    });
    if (!result) return expired();
    const response = json(result.result);
    response.headers.set("Readback-Receipt", result.replayed ? "replayed" : "created");
    return response;
  } catch (error) { return progressFailure(error); }
}

export async function readProgress<T>(request: NextRequest, read: (tx: TransactionSql, owner: string) => Promise<T>) {
  try {
    const result = await database().begin("isolation level repeatable read read only", async tx => {
      const owner = await sessionAccount(request.cookies.get(sessionCookie)?.value, tx);
      return owner ? read(tx, owner.id) : null;
    });
    return result ? json(result) : expired();
  } catch (error) { return progressFailure(error); }
}
