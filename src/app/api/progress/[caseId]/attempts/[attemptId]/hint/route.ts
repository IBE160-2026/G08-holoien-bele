import type { NextRequest } from "next/server";
import { protectedPost } from "@/server/accounts/protected-post";
import { progressFailure } from "@/server/progress/http";
import { hintForAttempt, ProgressFailure } from "@/server/progress/service";

export async function POST(request: NextRequest, context: RouteContext<"/api/progress/[caseId]/attempts/[attemptId]/hint">) {
  const { caseId, attemptId } = await context.params;
  try {
    return await protectedPost(request, "/interview", async (tx, owner) => {
      const input = await request.json().catch(() => null);
      if (!Number.isSafeInteger(input?.expectedRevision) || input.expectedRevision < 0 || Object.keys(input).length !== 1) {
        throw new ProgressFailure("INVALID_INPUT", "Invalid case revision.");
      }
      return hintForAttempt(tx, owner.id, caseId, attemptId, input.expectedRevision);
    });
  } catch (error) { return progressFailure(error); }
}
