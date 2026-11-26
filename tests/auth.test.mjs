import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEmail, parsePassword, parseCode, parseAuthConfig } from "../src/lib/auth-model.ts";

test("email input is normalized and bounded", () => {
  assert.equal(parseEmail("  Test@Example.com "), "test@example.com");
  for (const value of [null, "", "a@b", "a b@example.com", "x".repeat(255) + "@example.com"]) {
    assert.equal(parseEmail(value), null);
  }
});

test("password validation preserves whitespace and requires strong new passwords", () => {
  assert.equal(parsePassword("short", true), null);
  assert.equal(parsePassword("short", false), "short");
  assert.equal(parsePassword(" a longer password ", true), " a longer password ");
  assert.equal(parsePassword("a".repeat(129), false), null);
});

test("verification codes preserve leading zeros and reject malformed values", () => {
  assert.equal(parseCode(" 012345 "), "012345");
  for (const value of [123456, "12345", "1234567", "abcdef", null]) {
    assert.equal(parseCode(value), null);
  }
});

test("configuration fails closed without accepting secret keys or remote plaintext", () => {
  const key = "sb_publishable_fixture";
  assert.deepEqual(parseAuthConfig("https://example.supabase.co", key), {
    url: "https://example.supabase.co",
    key,
  });
  assert.equal(parseAuthConfig(undefined, key), null);
  assert.equal(parseAuthConfig("https://example.supabase.co", "sb_secret_fixture"), null);
  assert.equal(parseAuthConfig("http://example.com", key), null);
  assert.equal(parseAuthConfig("https://user:pass@example.com", key), null);
  assert.equal(parseAuthConfig("https://example.com/path", key), null);
});
