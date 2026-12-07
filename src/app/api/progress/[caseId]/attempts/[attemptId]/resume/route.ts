import type { NextRequest } from "next/server";
import { protectedPost } from "@/server/accounts/protected-post";
import { progressFailure } from "@/server/progress/http";
import { currentView, ProgressFailure } from "@/server/progress/service";

export async function POST(request: NextRequest, context: RouteContext<"/api/progress/[caseId]/attempts/[attemptId]/resume">) {
  const { caseId, attemptId } = await context.params;
  try {
    return await protectedPost(request, "/briefing", async (tx, owner) => {
      const current = await currentView(tx, owner.id, caseId);
      if (current.state.phase !== "briefing" || current.state.attemptId !== attemptId) {
        throw new ProgressFailure("RECORD_NOT_FOUND", "Case file unavailable.");
      }
      return { current };
    });
  } catch (error) { return progressFailure(error); }
}
