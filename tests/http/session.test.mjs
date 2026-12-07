import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { query } from "../support/compose-db.mjs";
import { sessionFixture } from "../support/session-clock.mjs";

const origin = "http://127.0.0.1:3000";
const expired = { code: "SESSION_EXPIRED", message: "Your session has expired. Sign in to continue. Your saved progress is safe." };
const password = "Review the North Quay file";

function post(path, cookie, headers = { Origin: origin }, body = {}) {
  return fetch(origin + "/api/account/" + path, {
    method: "POST", redirect: "manual",
    headers: { Cookie: cookie, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

async function accountPair(t) {
  const username = "session_" + randomUUID().slice(0, 8);
  t.after(() => query(`DELETE FROM readback.accounts WHERE username_key = '${username}'`));
  async function authenticate(path, status) {
    const res = await post(path, "", { Origin: origin }, { username, password });
    assert.equal(res.status, status);
    const cookie = res.headers.get("set-cookie").split(";")[0];
    return { cookie, db: sessionFixture(cookie.split("=")[1]) };
  }
  return { username, first: await authenticate("register", 201), second: await authenticate("sign-in", 200) };
}

test("only explicit same-origin activity refreshes the current device's idle clock", async t => {
  const { username, first, second } = await accountPair(t);
  first.db.age(479, 29);
  const before = first.db.clock();
  const secondBefore = second.db.clock();
  for (const path of ["/profile", "/", "/profile"]) {
    const res = await fetch(origin + path, { headers: { Cookie: first.cookie }, redirect: "manual" });
    assert.equal(res.status, 200);
  }
  for (const path of ["profile", "sign-out"]) {
    for (const headers of [{}, { Origin: "https://example.invalid" }]) {
      const denied = await post(path, first.cookie, headers);
      assert.equal(denied.status, 403);
      assert.equal(denied.headers.has("set-cookie"), false);
    }
  }
  assert.deepEqual(first.db.clock(), before);
  const deliberate = await post("profile", first.cookie);
  assert.equal(deliberate.status, 200);
  assert.deepEqual(await deliberate.json(), { displayName: username });
  const after = first.db.clock();
  assert.equal(after[0], before[0]);
  assert.ok(Date.parse(after[1]) > Date.parse(before[1]));
  assert.deepEqual(second.db.clock(), secondBefore);
});

test("idle and absolute expiry reject reads, refresh and the protected logout mutation", async t => {
  const { first, second } = await accountPair(t);
  const secondBefore = second.db.clock();
  for (const [issued, idle] of [[90, 30], [480, 1]]) {
    first.db.age(issued, idle);
    const before = first.db.clock();
    const read = await fetch(origin + "/profile", { headers: { Cookie: first.cookie }, redirect: "manual" });
    assert.equal(new URL(read.headers.get("location"), origin).search, "?reason=expired");
    for (const path of ["profile", "sign-out"]) {
      const denied = await post(path, first.cookie);
      assert.equal(denied.status, 401);
      assert.match(denied.headers.get("cache-control"), /no-store/);
      assert.deepEqual(await denied.json(), expired);
    }
    assert.deepEqual(first.db.clock(), before, "expiry prevents the write and the idle refresh");
  }
  assert.deepEqual(second.db.clock(), secondBefore);
  assert.equal((await post("profile", second.cookie)).status, 200);
  const missing = await post("profile", "");
  assert.equal(missing.status, 401);
  assert.deepEqual(await missing.json(), expired);
});

test("logout deletes just the active session, expires its cookie and rejects reuse", async t => {
  const { first, second } = await accountPair(t);
  const secondBefore = second.db.clock();
  const out = await post("sign-out", first.cookie);
  assert.equal(out.status, 200);
  assert.deepEqual(await out.json(), { signedOut: true });
  assert.match(out.headers.get("set-cookie"), /^readback_session=;.*Max-Age=0/i);
  assert.equal(first.db.clock(), null);
  assert.deepEqual(second.db.clock(), secondBefore);
  assert.equal((await post("profile", first.cookie)).status, 401);
  assert.equal((await post("profile", second.cookie)).status, 200);
});
