import "server-only";
import { database } from "@/server/db/client";
import { hashPassword } from "./password";
import { issueSession } from "./session";

export async function registerAccount(displayName: string, usernameKey: string, normalizedPassword: string) {
  const hash = await hashPassword(normalizedPassword);
  return database().begin(async tx => {
    const [account] = await tx<{ id: string }[]>`
      INSERT INTO readback.accounts (display_name, username_key, password_hash)
      VALUES (${displayName}, ${usernameKey}, ${hash})
      ON CONFLICT (username_key) DO NOTHING RETURNING id`;
    if (!account) return null;
    return issueSession(tx, account.id);
  });
}
