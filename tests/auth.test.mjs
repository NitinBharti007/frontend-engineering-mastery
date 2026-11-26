import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseEmail,
  parsePassword,
  callbackCode,
  parseSiteOrigin,
  recoveryGrant,
  recoveryRequest,
  recoveryRequestEmail,
  recoveryRequestLifetime,
  validRecoveryGrant,
  parseAuthConfig,
} from "../src/lib/auth-model.ts";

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

test("callback accepts one code and rejects provider errors and malformed values", () => {
  assert.equal(callbackCode(new URLSearchParams("code=abc-123")), "abc-123");
  for (const query of [
    "",
    "code=",
    "code=a&code=b",
    "code=a&error=denied",
    "code=a%2Fb",
    "access_token=secret",
  ]) {
    assert.equal(callbackCode(new URLSearchParams(query)), null);
  }
});

test("site origin is explicit, HTTPS except loopback, and excludes credentials and paths", () => {
  assert.equal(parseSiteOrigin("http://localhost:3000"), "http://localhost:3000");
  assert.equal(parseSiteOrigin("https://app.example.com/"), "https://app.example.com");
  for (const url of [
    undefined,
    "http://example.com",
    "https://user:pass@example.com",
    "https://example.com/path",
    "https://example.com/?next=x",
  ]) {
    assert.equal(parseSiteOrigin(url), null);
  }
});

test("recovery marker is session bound and expires", () => {
  const id = "12345678-1234-1234-1234-123456789abc";
  const grant = recoveryGrant(id, 1000);
  assert.ok(grant);
  assert.equal(validRecoveryGrant(grant, id, 1001), true);
  assert.equal(validRecoveryGrant(grant, "87654321-1234-1234-1234-123456789abc", 1001), false);
  assert.equal(validRecoveryGrant(grant, id, 601000), false);
  assert.equal(validRecoveryGrant(id + ":999999999", id, 1000), false);
  assert.equal(recoveryGrant(null), null);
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

test("pending recovery requests are email-bound and time-limited", () => {
  const marker = recoveryRequest("test@example.com", 1000);
  assert.equal(recoveryRequestEmail(marker, 1001), "test@example.com");
  assert.equal(recoveryRequestEmail(marker, 1000 + recoveryRequestLifetime * 1000), null);
  assert.equal(recoveryRequestEmail('["test@example.com",999999999]', 1000), null);
  assert.equal(recoveryRequestEmail("bad", 1000), null);
});
