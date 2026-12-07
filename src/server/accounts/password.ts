import "server-only";
import { randomBytes, scrypt } from "node:crypto";

const parameters = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(normalized: string) {
  const salt = randomBytes(16);
  const key = await new Promise<Buffer>((resolve, reject) => {
    scrypt(normalized, salt, 64, parameters, (error, result) => error ? reject(error) : resolve(result));
  });
  return ["scrypt", parameters.N, parameters.r, parameters.p, parameters.maxmem,
    salt.toString("hex"), key.toString("hex")].join("$");
}
