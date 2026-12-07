import type { NextRequest } from "next/server";
import { protectedPost } from "@/server/accounts/protected-post";
import { progressFailure } from "@/server/progress/http";
import { accessReview } from "@/server/progress/review";

export async function POST(request: NextRequest, context: RouteContext<"/api/progress/[caseId]/attempts/[attemptId]/review">) {
  const { caseId, attemptId } = await context.params;
  try {
    return await protectedPost(request, "/profile", async (tx, owner, session) =>
      accessReview(tx, owner.id, session, caseId, attemptId, await request.json().catch(() => null)));
  } catch (error) { return progressFailure(error); }
}
