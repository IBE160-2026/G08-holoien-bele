import assert from "node:assert/strict";
import { query } from "../support/compose-db.mjs";
import { randomUUID } from "node:crypto";
import test from "node:test";

const origin = "http://127.0.0.1:3000";
const phrase = "  Witness café register  ";
const invalid = { error: "invalid", message: "Invalid username or password." };
const limited = { error: "limited", message: "Too many sign-in attempts. Please try again later." };

function fixture(t) {
  const prefix = "reader" + randomUUID().slice(0, 8);
  t.after(() => query(`DELETE FROM readback.login_failures WHERE starts_with(username_key, '${prefix}')`));
  return prefix;
}

function post(path, username, password, headers = { Origin: origin }) {
  return fetch(origin + "/api/account/" + path, {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ username, password }),
  });
}

const login = (name, password, headers) => post("sign-in", name, password, headers);

test("sign-in preserves whole normalized credentials and returns a fresh account-bound session", async t => {
  const name = fixture(t) + "Case";
  const registered = await post("register", name, phrase);
  assert.equal(registered.status, 201);
  for (const headers of [{}, { Origin: "https://example.invalid" }]) {
    assert.equal((await login(name, phrase, headers)).status, 403);
  }
  assert.equal(query(`SELECT count(*) FROM readback.login_failures WHERE username_key = '${name.toLowerCase()}'`), "0");
  for (const [user, password] of [
    [name + "x", phrase], [name, phrase.toUpperCase()], [name, phrase.trim()],
    [name, "🗂".repeat(129)], [name, null],
  ]) {
    const response = await login(user, password);
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), invalid);
    assert.equal(response.headers.has("set-cookie"), false);
  }
  const response = await login("  " + name.toUpperCase() + " ", phrase.normalize("NFD"));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { signedIn: true });
  assert.match(response.headers.get("cache-control"), /no-store/);
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  assert.notEqual(cookie.split(";")[0], registered.headers.get("set-cookie").split(";")[0]);
  const profile = await fetch(origin + "/profile", { headers: { Cookie: cookie.split(";")[0] }, redirect: "manual" });
  assert.equal(profile.status, 200);
  assert.ok((await profile.text()).includes(name));
  assert.equal(query(`SELECT count(*) FROM readback.login_failures WHERE username_key = '${name.toLowerCase()}' AND NOT counts_for_pair`), "4");
});

test("concurrent failures stop at five per normalized pair and one expiry reopens the window", async t => {
  const key = fixture(t);
  assert.equal((await post("register", key, phrase)).status, 201);
  const attempts = await Promise.all(Array.from({ length: 8 }, (_, i) =>
    login(i % 2 ? " " + key.toUpperCase() + " " : key, "incorrect password here", {
      Origin: origin, "x-vercel-forwarded-for": "192.0.2." + (i + 1),
    })));
  assert.deepEqual(attempts.map(r => r.status).sort(), [401, 401, 401, 401, 401, 429, 429, 429]);
  const history = () => query(`SELECT json_agg(f ORDER BY id) FROM readback.login_failures f WHERE username_key = '${key}'`);
  const before = history();
  const blocked = await login(key, phrase);
  assert.equal(blocked.status, 429);
  assert.deepEqual(await blocked.json(), limited);
  assert.equal(blocked.headers.has("set-cookie"), false);
  assert.equal(history(), before);
  query(`UPDATE readback.login_failures SET failed_at = clock_timestamp() - interval '16 minutes'
         WHERE id = (SELECT id FROM readback.login_failures WHERE username_key = '${key}' ORDER BY failed_at LIMIT 1)`);
  assert.equal((await login(key, phrase)).status, 200);
  const retained = JSON.parse(history());
  assert.equal(retained.length, 4);
  assert.ok(retained.every(row => row.ip === "127.0.0.1" && !row.counts_for_pair));
  assert.equal((await login(key, "incorrect again")).status, 401);
  assert.equal((await login(key, "incorrect again")).status, 401);
});

test("concurrent usernames share the twenty-failure IP cap including cleared pair history", async t => {
  const key = fixture(t);
  assert.equal((await post("register", key, phrase)).status, 201);
  assert.equal((await login(key, "incorrect password")).status, 401);
  assert.equal((await login(key, phrase)).status, 200);
  const window = "ip = '127.0.0.1' AND failed_at > clock_timestamp() - interval '15 minutes'";
  const existing = Number(query(`SELECT count(*) FROM readback.login_failures WHERE ${window}`));
  assert.ok(existing >= 1 && existing < 19, "test needs room in its disposable Compose IP bucket");
  query(`INSERT INTO readback.login_failures (ip, username_key, failed_at)
         SELECT '127.0.0.1', '${key}' || n, clock_timestamp() - interval '5 minutes'
         FROM generate_series(1, ${19 - existing}) n`);
  const attempts = await Promise.all(Array.from({ length: 5 }, (_, i) => login(key + "race" + i, phrase)));
  assert.deepEqual(attempts.map(r => r.status).sort(), [401, 429, 429, 429, 429]);
  assert.equal((await login(key, phrase)).status, 429);
  assert.equal(query(`SELECT count(*) FROM readback.login_failures WHERE ${window}`), "20");
  query(`UPDATE readback.login_failures SET failed_at = clock_timestamp() - interval '16 minutes'
         WHERE username_key = '${key}' AND NOT counts_for_pair`);
  assert.equal((await login(key, phrase)).status, 200);
  assert.equal(query(`SELECT count(*) FROM readback.login_failures WHERE ${window}`), "19");
});
