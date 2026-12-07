import { sql } from "drizzle-orm";
import { boolean, foreignKey, index, inet, integer, jsonb, pgSchema, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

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

export const loginFailures = readback.table("login_failures", {
  id: uuid().primaryKey().defaultRandom(),
  ip: inet().notNull(),
  usernameKey: text("username_key").notNull(),
  countsForPair: boolean("counts_for_pair").notNull().default(true),
  failedAt: timestamp("failed_at", { withTimezone: true }).notNull().default(sql`clock_timestamp()`),
}, (columns) => [index("login_failures_ip_time").on(columns.ip, columns.failedAt)]);

export const saveSlots = readback.table("save_slots", {
  accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  caseId: text("case_id").notNull(),
  revision: integer().notNull(),
  attemptId: uuid("attempt_id").notNull().unique(),
  completedAttemptId: uuid("completed_attempt_id"),
  completedSnapshot: jsonb("completed_snapshot"),
  caseVersion: text("case_version").notNull(),
  state: jsonb().notNull(),
}, (t) => [
  primaryKey({ columns: [t.accountId, t.caseId] }),
  foreignKey({ columns: [t.caseId, t.caseVersion], foreignColumns: [caseVersions.caseId, caseVersions.version] }),
]);

export const submissionReviews = readback.table("submission_reviews", {
  sessionDigest: text("session_digest").notNull().references(() => sessions.tokenDigest, { onDelete: "cascade" }),
  caseId: text("case_id").notNull(),
  attemptId: uuid("attempt_id").notNull(),
  revision: integer().notNull(),
  keyDigest: text("key_digest").notNull(),
  opened: boolean().notNull().default(false),
}, (t) => [primaryKey({ columns: [t.sessionDigest, t.caseId] })]);

export const actionReceipts = readback.table("action_receipts", {
  accountId: uuid("account_id").notNull(),
  caseId: text("case_id").notNull(),
  actionId: uuid("action_id").notNull(),
  expectedRevision: integer("expected_revision").notNull(),
  action: jsonb().notNull(),
  outcome: jsonb().notNull(),
}, (t) => [
  primaryKey({ columns: [t.accountId, t.caseId, t.actionId] }),
  foreignKey({ columns: [t.accountId, t.caseId], foreignColumns: [saveSlots.accountId, saveSlots.caseId] }).onDelete("cascade"),
]);
