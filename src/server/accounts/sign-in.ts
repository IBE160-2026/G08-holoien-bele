import "server-only";
import { createHash } from "node:crypto";
import { database } from "@/server/db/client";
import { allowedPasswordLength, normalizePassword, normalizeUsername } from "@/shared/registration";
import { verifyPassword } from "./password";
import { issueSession } from "./session";

export async function signIn(ip: string, username: unknown, password: unknown) {
  const name = normalizeUsername(username);
  // Keep malformed names separate without storing arbitrary user input.
  const key = name.valid ? name.usernameKey : "invalid:" + createHash("sha256").update(name.usernameKey).digest("hex");
  return database().begin(async tx => {
    // Competing instances queue on the same canonical IP for the entire decision.
    await tx`SELECT pg_advisory_xact_lock(hashtextextended(${ip}, 13))`;
    await tx`DELETE FROM readback.login_failures
      WHERE ip = ${ip} AND failed_at <= statement_timestamp() - interval '15 minutes'`;
    const [counts] = await tx<{ total: number; pair: number }[]>`
      SELECT count(*)::int AS total,
        count(*) FILTER (WHERE username_key = ${key} AND counts_for_pair)::int AS pair
      FROM readback.login_failures
      WHERE ip = ${ip} AND failed_at > statement_timestamp() - interval '15 minutes'`;
    if (counts.total >= 20 || counts.pair >= 5) return { status: "limited" } as const;

    const [account] = await tx<{ id: string; password_hash: string }[]>`
      SELECT id, password_hash FROM readback.accounts WHERE username_key = ${key}`;
    const normalized = normalizePassword(password);
    const verified = allowedPasswordLength(normalized) && await verifyPassword(normalized, account?.password_hash);
    if (!account || !verified || !name.valid) {
      await tx`INSERT INTO readback.login_failures (ip, username_key) VALUES (${ip}, ${key})`;
      return { status: "invalid" } as const;
    }

    await tx`UPDATE readback.login_failures SET counts_for_pair = false
      WHERE ip = ${ip} AND username_key = ${key} AND counts_for_pair`;
    const token = await issueSession(tx, account.id);
    return { status: "ok", token } as const;
  });
}
