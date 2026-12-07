import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error("MIGRATION_DATABASE_URL is required");
const sql = postgres(url, {
  max: 1, prepare: false,
  ssl: process.env.READBACK_LOCAL === "1" ? false : "verify-full",
});
try {
  await migrate(drizzle(sql), { migrationsFolder: "./drizzle" });
} finally {
  await sql.end();
}
