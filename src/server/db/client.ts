import "server-only";
import postgres from "postgres";

let client: ReturnType<typeof postgres>;
export function database() {
  if (client) return client;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  client = postgres(url, {
    max: 2,
    prepare: false,
    ssl: process.env.READBACK_LOCAL === "1" ? false : "verify-full",
    connect_timeout: 5,
    idle_timeout: 20,
  });
  return client;
}
