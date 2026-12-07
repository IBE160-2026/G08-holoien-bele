import assert from "node:assert/strict";
import test from "node:test";
import { loginIp } from "../src/server/accounts/login-ip.ts";

test("Compose always uses the fixed loopback bucket", () => {
  assert.equal(loginIp(new Headers(), true), "127.0.0.1");
  assert.equal(loginIp(new Headers({ "x-vercel-forwarded-for": "203.0.113.5" }), true), "127.0.0.1");
});

test("hosted sign-in requires one validated platform IP and canonicalizes IPv6", () => {
  const header = value => new Headers({ "x-vercel-forwarded-for": value });
  assert.equal(loginIp(new Headers({ "x-forwarded-for": "192.0.2.1" }), false), null);
  for (const value of ["", "invalid", "192.0.2.1, 192.0.2.2", "192.0.2.1:80", "fe80::1%eth0"]) {
    assert.equal(loginIp(header(value), false), null);
  }
  assert.equal(loginIp(header("192.0.2.1"), false), "192.0.2.1");
  assert.equal(loginIp(header("2001:0DB8:0:0:0:0:0:1"), false), "2001:db8::1");
});
