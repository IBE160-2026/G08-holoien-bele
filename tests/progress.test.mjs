import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { NORTH_QUAY_CASE, errorStatuses } from "../src/shared/progress.ts";

test("the stable case ID resolves to the approved artifact", () => {
  const data = JSON.parse(readFileSync(new URL("../.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data.json", import.meta.url), "utf8"));
  assert.equal(NORTH_QUAY_CASE, data.case_id);
  assert.equal(data.status, "approved");
});

test("clients distinguish refresh conflicts, ID reuse and missing receipts", () => {
  assert.deepEqual(errorStatuses, {
    INVALID_INPUT: 400, SESSION_EXPIRED: 401, RECORD_NOT_FOUND: 404,
    RECEIPT_NOT_FOUND: 404, STALE_PROGRESS: 409, ACTION_ID_REUSE: 409,
  });
});
