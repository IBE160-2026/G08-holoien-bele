import { pgSchema, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const readback = pgSchema("readback");
export const caseVersions = readback.table("case_versions", {
  caseId: text("case_id").notNull(),
  version: text("version").notNull(),
  digest: text("digest").notNull(),
}, (columns) => [primaryKey({ columns: [columns.caseId, columns.version] })]);

export const accounts = readback.table("accounts", {
  id: uuid().primaryKey().defaultRandom(),
  usernameKey: text("username_key").notNull().unique(),
  displayName: text("display_name").notNull(),
  passwordHash: text("password_hash").notNull(),
});

export const sessions = readback.table("sessions", {
  tokenDigest: text("token_digest").primaryKey(),
  accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
});
