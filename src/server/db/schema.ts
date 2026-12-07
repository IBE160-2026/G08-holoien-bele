import { pgSchema, primaryKey, text } from "drizzle-orm/pg-core";

export const readback = pgSchema("readback");
export const caseVersions = readback.table("case_versions", {
  caseId: text("case_id").notNull(),
  version: text("version").notNull(),
  digest: text("digest").notNull(),
}, (columns) => [primaryKey({ columns: [columns.caseId, columns.version] })]);
