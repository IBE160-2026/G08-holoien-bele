import { execFileSync } from "node:child_process";

export function query(sql) {
  return execFileSync("docker", ["compose", "exec", "-T", "db", "psql", "-X", "-v", "ON_ERROR_STOP=1",
    "-U", "readback_owner", "-d", "readback", "-Atc", sql], { encoding: "utf8" }).trim();
}
