import { northQuayCase, approvedDigest } from "@/server/cases/north-quay";
import { database } from "@/server/db/client";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const data = northQuayCase();
    const [registered] = await database()`
      SELECT digest FROM readback.case_versions
      WHERE case_id = ${data.case_id} AND version = ${data.version}`;
    if (registered?.digest !== approvedDigest) throw new Error("Case version is missing");
    return Response.json({ ready: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ready: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
