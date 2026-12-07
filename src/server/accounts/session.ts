import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { TransactionSql } from "postgres";
import { database } from "@/server/db/client";

export const sessionCookie = "readback_session";
export const cookieOptions = () => ({
  httpOnly: true, sameSite: "lax" as const, path: "/",
  secure: process.env.READBACK_LOCAL !== "1", maxAge: 8 * 60 * 60,
});

function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueSession(tx: TransactionSql, accountId: string) {
  const token = randomBytes(32).toString("base64url");
  await tx`INSERT INTO readback.sessions (account_id, token_digest) VALUES (${accountId}, ${digest(token)})`;
  return token;
}

type Account = { id: string; displayName: string };

function validToken(token: string | undefined): token is string {
  return !!token && /^[A-Za-z0-9_-]{43}$/.test(token);
}

function withinDeadlines() {
  return database()`s.issued_at > statement_timestamp() - interval '8 hours'
    AND s.last_active_at > statement_timestamp() - interval '30 minutes'`;
}

// Rendering, prefetches and polling only read the session.
export async function sessionAccount(token: string | undefined, sql: ReturnType<typeof database> | TransactionSql = database()) {
  if (!validToken(token)) return null;
  const [account] = await sql<Account[]>`
    SELECT a.id, a.display_name AS "displayName"
      FROM readback.sessions s JOIN readback.accounts a ON a.id = s.account_id
     WHERE s.token_digest = ${digest(token)} AND ${withinDeadlines()}`;
  return account ?? null;
}

export type SessionAction<T = Record<string, unknown>> = (
  tx: TransactionSql, account: Account, tokenDigest: string
) => Promise<T>;

export async function runSessionAction<T>(token: string | undefined, action: SessionAction<T>) {
  if (!validToken(token)) return null;
  const tokenDigest = digest(token);
  return database().begin(async tx => {
    // Serialize deliberate actions with logout. Sample the database clock in
    // the following statement, after any wait for the session row lock.
    await tx`SELECT token_digest FROM readback.sessions WHERE token_digest = ${tokenDigest} FOR UPDATE`;
    const [account] = await tx<Account[]>`
      UPDATE readback.sessions s SET last_active_at = statement_timestamp()
        FROM readback.accounts a
       WHERE s.token_digest = ${tokenDigest} AND a.id = s.account_id AND ${withinDeadlines()}
       RETURNING a.id, a.display_name AS "displayName"`;
    if (!account) return null;
    return action(tx, account, tokenDigest);
  });
}
