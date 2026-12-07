import type { NextRequest } from "next/server";
import { readProgress } from "@/server/progress/http";
import { receiptView } from "@/server/progress/service";

export async function GET(request: NextRequest, context: RouteContext<"/api/progress/[caseId]/receipts/[actionId]">) {
  const { caseId, actionId } = await context.params;
  return readProgress(request, (tx, owner) => receiptView(tx, owner, caseId, actionId));
}
