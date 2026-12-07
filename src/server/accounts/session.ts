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

export async function sessionAccount(token: string | undefined) {
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const [account] = await database()< { id: string; displayName: string }[] >`
    SELECT a.id, a.display_name AS "displayName"
      FROM readback.sessions s JOIN readback.accounts a ON a.id = s.account_id
     WHERE s.token_digest = ${digest(token)}
       AND s.issued_at > now() - interval '8 hours'
       AND s.last_active_at > now() - interval '30 minutes'`;
  return account ?? null;
}
