import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const parameters = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const prefix = ["scrypt", parameters.N, parameters.r, parameters.p, parameters.maxmem].join("$");

// Use the same cost for an unknown account without storing a dummy credential.
const dummyHash = [prefix, "00".repeat(16), "00".repeat(64)].join("$");

function derive(normalized: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(normalized, salt, 64, parameters, (error, key) => error ? reject(error) : resolve(key));
  });
}

export async function hashPassword(normalized: string) {
  const salt = randomBytes(16);
  const key = await derive(normalized, salt);
  return [prefix, salt.toString("hex"), key.toString("hex")].join("$");
}

export async function verifyPassword(normalized: string, storedHash: string | undefined) {
  const fields = (storedHash ?? dummyHash).split("$");
  const [salt, expected] = fields.slice(5);
  if (fields.length !== 7 || fields.slice(0, 5).join("$") !== prefix
    || !/^[0-9a-f]{32}$/.test(salt) || !/^[0-9a-f]{128}$/.test(expected)) {
    return false;
  }
  const key = await derive(normalized, Buffer.from(salt, "hex"));
  return timingSafeEqual(key, Buffer.from(expected, "hex")) && storedHash !== undefined;
}
