import { createHash } from "node:crypto";
import { query } from "./compose-db.mjs";

export function sessionFixture(token) {
  const digest = createHash("sha256").update(token).digest("hex");
  const row = `FROM readback.sessions WHERE token_digest = '${digest}'`;
  return {
    age(issuedMinutes, idleMinutes) {
      query(`UPDATE readback.sessions
                SET issued_at = statement_timestamp() - ${Number(issuedMinutes)} * interval '1 minute',
                    last_active_at = statement_timestamp() - ${Number(idleMinutes)} * interval '1 minute'
              WHERE token_digest = '${digest}'`);
    },
    clock() {
      const value = query(`SELECT json_build_array(issued_at, last_active_at) ${row}`);
      return value ? JSON.parse(value) : null;
    },
  };
}
