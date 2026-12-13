import "server-only";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NORTH_QUAY_CASE } from "@/shared/progress";
import type definition from "../../../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json";

const directory = ".docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08";
export const currentCaseVersion = "1.3";
export const approvedDigest = "78b8cb2a848d79c50e4aaf5da6515cdbf911aa854bd43bfc00df40d64bd61ff0";
const artifacts = new Map([
  ["1.2", { file: "case-data-1.2.json", digest: "eb8d6eafd96bdf798f49a0ab2cebb266b6c446c364c2b707f265f50b074eebe7" }],
  [currentCaseVersion, { file: "case-data.json", digest: approvedDigest }],
]);
const loaded = new Map<string, typeof definition>();

export function northQuayCase(version: string = currentCaseVersion) {
  const cached = loaded.get(version);
  if (cached) return cached;
  const artifact = artifacts.get(version);
  if (!artifact) throw new Error("Pinned case version is unavailable");
  const text = readFileSync(join(process.cwd(), directory, artifact.file), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const digest = createHash("sha256").update(text).digest("hex");
  const data: typeof definition = JSON.parse(text);
  if (digest !== artifact.digest || data.version !== version || data.case_id !== NORTH_QUAY_CASE || data.status !== "approved") {
    throw new Error("Packaged case does not match the approved version");
  }
  loaded.set(version, data);
  return data;
}
