import "server-only";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NORTH_QUAY_CASE } from "@/shared/progress";
import type definition from "../../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";

const artifact = ".docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";
export const approvedDigest = "eb8d6eafd96bdf798f49a0ab2cebb266b6c446c364c2b707f265f50b074eebe7";
let loaded: typeof definition | undefined;

export function northQuayCase() {
  if (loaded) return loaded;
  const text = readFileSync(join(process.cwd(), artifact), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const digest = createHash("sha256").update(text).digest("hex");
  const data: typeof definition = JSON.parse(text);
  if (digest !== approvedDigest || data.case_id !== NORTH_QUAY_CASE || data.status !== "approved") {
    throw new Error("Packaged case does not match the approved version");
  }
  loaded = data;
  return data;
}
