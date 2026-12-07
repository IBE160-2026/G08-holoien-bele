import type { NextRequest } from "next/server";
import { readProgress } from "@/server/progress/http";
import { currentView } from "@/server/progress/service";

export async function GET(request: NextRequest, context: RouteContext<"/api/progress/[caseId]">) {
  const { caseId } = await context.params;
  return readProgress(request, (tx, owner) => currentView(tx, owner, caseId));
}
