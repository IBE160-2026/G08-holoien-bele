import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash, randomUUID, scryptSync } from "node:crypto";
import test from "node:test";
import { dictionary } from "@zxcvbn-ts/language-common";

const origin = "http://127.0.0.1:3000";
const username = () => "Reader_" + randomUUID().slice(0, 8);
function register(name, password, headers = { Origin: origin }) {
  return fetch(origin + "/api/account/register", {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ username: name, password }),
  });
}

test("HTTP registration validates the full input and rejects untrusted or missing origins", async () => {
  const name = username();
  const word = dictionary["passwords-common"].find(w => /^[a-z]{15,}$/.test(w));
  for (const [user, pass, field, message] of [
    ["ab", "permitted long phrase", "username", "Username must be 3-24 characters using only letters, numbers or underscores."],
    ["x".repeat(25), "permitted long phrase", "username", "Username must be 3-24 characters using only letters, numbers or underscores."],
    [name, "🗂".repeat(14), "password", "Password must be between 15 and 128 characters."],
    [name, "🗂".repeat(129), "password", "Password must be between 15 and 128 characters."],
    [name, word.toUpperCase(), "password", "Choose a less common password."],
  ]) {
    const response = await register(user, pass);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).errors[field], message);
    assert.equal(response.headers.has("set-cookie"), false);
  }
  for (const headers of [{}, { Origin: "https://example.invalid" }]) {
    assert.equal((await register(name, "permitted long phrase", headers)).status, 403);
  }
});

test("registration atomically creates one account and digest-backed session and only exposes its public profile", async () => {
  const displayName = username();
  const key = displayName.toLowerCase();
  const password = " " + "e\u0301".repeat(125) + "🗂 ";
  const responses = await Promise.all([register(" " + displayName + " ", password), register(displayName, password)]);
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
  const created = responses.find(r => r.status === 201);
  const taken = responses.find(r => r.status === 409);
  assert.equal((await taken.json()).errors.username, "That username is already taken.");
  assert.equal((await register(key, password)).status, 409);
  assert.deepEqual(await created.json(), { registered: true });
  assert.match(created.headers.get("cache-control"), /no-store/);
  const cookie = created.headers.get("set-cookie");
  const pair = cookie.split(";")[0];
  assert.match(pair, /^readback_session=[A-Za-z0-9_-]{43}$/);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=lax/i);
  assert.match(cookie, /Path=\//i);
  assert.doesNotMatch(cookie, /Domain=|; Secure/i);
  const stored = JSON.parse(execFileSync("docker", ["compose", "exec", "-T", "db", "psql", "-U", "readback_owner", "-d", "readback", "-Atc",
    `SELECT json_agg(row_to_json(row)) FROM (SELECT a.username_key, a.display_name, a.password_hash, s.token_digest
       FROM readback.accounts a JOIN readback.sessions s ON s.account_id=a.id WHERE a.username_key='${key}') row`
  ], { encoding: "utf8" }));
  assert.equal(stored.length, 1);
  const row = stored[0];
  assert.equal(row.username_key, key);
  assert.equal(row.display_name, displayName);
  const digest = createHash("sha256").update(pair.split("=")[1]).digest("hex");
  assert.equal(row.token_digest === digest, true);
  const [algorithm, N, r, p, cap, salt, hash] = row.password_hash.split("$");
  assert.deepEqual([algorithm, N, r, p, cap], ["scrypt", "32768", "8", "3", "67108864"]);
  assert.match(salt, /^[0-9a-f]{32}$/);
  const expected = scryptSync(password.normalize("NFC"), Buffer.from(salt, "hex"), 64,
    { N: Number(N), r: Number(r), p: Number(p), maxmem: Number(cap) }).toString("hex");
  assert.equal(hash === expected, true);
  const profile = await fetch(origin + "/profile", { headers: { Cookie: pair }, redirect: "manual" });
  assert.equal(profile.status, 200);
  const html = await profile.text();
  assert.ok(html.includes(displayName));
  for (const privateValue of [row.password_hash, row.token_digest, pair.split("=")[1], password.normalize("NFC")]) {
    assert.equal(html.includes(privateValue), false);
  }
  const anonymous = await fetch(origin + "/profile", { redirect: "manual" });
  assert.ok([303, 307, 308].includes(anonymous.status));
});
