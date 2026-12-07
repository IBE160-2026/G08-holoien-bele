import assert from "node:assert/strict";
import test from "node:test";
import { dictionary } from "@zxcvbn-ts/language-common";
import { validateRegistration } from "../src/shared/registration.ts";

const permitted = "  a long Readback test phrase  ";
test("username rules trim both ends, preserve display case and require 3–24 ASCII name characters", () => {
  for (const [length, valid] of [[2,false],[3,true],[24,true],[25,false]]) {
    const result = validateRegistration("A".repeat(length), permitted);
    assert.equal(!result.errors.username, valid);
  }
  const result = validateRegistration("  Ab_2  ", permitted);
  assert.equal(result.displayName, "Ab_2");
  assert.equal(result.usernameKey, "ab_2");
  for (const name of ["ab cd", "Åbc", "abc!", null]) {
    assert.equal(validateRegistration(name, permitted).errors.username,
      "Username must be 3-24 characters using only letters, numbers or underscores.");
  }
});

test("whole NFC passwords count code points, preserve spaces and reject dictionary matches case-insensitively", () => {
  for (const [length, valid] of [[14,false],[15,true],[128,true],[129,false]]) {
    const result = validateRegistration("Ada", "🗂".repeat(length));
    assert.equal(result.errors.password, valid ? undefined : "Password must be between 15 and 128 characters.");
  }
  assert.equal(validateRegistration("Ada", permitted).normalizedPassword, permitted);
  assert.equal(validateRegistration("Ada", "e\u0301".repeat(15)).normalizedPassword, "é".repeat(15));
  const word = dictionary["passwords-common"].find(w => /^[a-z]{15,}$/.test(w));
  assert.ok(word);
  assert.equal(validateRegistration("Ada", word.toUpperCase()).errors.password, "Choose a less common password.");
  assert.equal(validateRegistration("Ada", " " + word + " ").errors.password, undefined);
});
