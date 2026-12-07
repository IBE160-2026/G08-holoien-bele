import { query } from "./compose-db.mjs";

// A constraint scoped to one synthetic request exercises PostgreSQL rollback
// after the slot INSERT, without a fault-injection branch in the application.
export function failReceipt(actionId) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(actionId)) throw new Error("Invalid fixture ID");
  const name = "test_receipt_" + actionId.replaceAll("-", "");
  query(`ALTER TABLE readback.action_receipts ADD CONSTRAINT ${name} CHECK (action_id <> '${actionId}') NOT VALID`);
  return () => query(`ALTER TABLE readback.action_receipts DROP CONSTRAINT IF EXISTS ${name}`);
}
