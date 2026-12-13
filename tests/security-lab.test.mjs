import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accessDecision,
  cookieDecision,
  identityTrace,
  outboundDecision,
  privacyDecision,
  protectionDecision,
  requestDecision,
  sessionTransition,
} from "../src/lib/security-lab.ts";

test("session expiry, renewal and revocation are distinct transitions", () => {
  assert.match(sessionTransition("guest", "request").message, /401/);
  assert.equal(sessionTransition("guest", "sign-in").state, "active");
  assert.match(sessionTransition("active", "request").message, /200/);
  assert.equal(sessionTransition("active", "expire").state, "expired");
  assert.equal(sessionTransition("expired", "refresh").state, "active");
  assert.equal(sessionTransition("active", "sign-out").state, "revoked");
  assert.equal(sessionTransition("revoked", "refresh").state, "revoked");
  assert.match(sessionTransition("revoked", "request").message, /401/);
});
test("access decisions enforce subject, tenant, action and entitlement regardless of rollout", () => {
  assert.equal(accessDecision("guest", "alpha", "read", true, true).status, 401);
  assert.equal(accessDecision("viewer", "alpha", "read", false, false).status, 200);
  assert.equal(accessDecision("viewer", "alpha", "edit", true, true).status, 403);
  assert.equal(accessDecision("editor", "beta", "read", true, true).status, 403);
  assert.equal(accessDecision("editor", "alpha", "edit", false, false).status, 200);
  assert.deepEqual(
    [true, false].map((flag) => accessDecision("editor", "alpha", "export", false, flag).status),
    [403, 403],
  );
  const hidden = accessDecision("editor", "alpha", "export", true, false);
  assert.equal(hidden.status, 200);
  assert.equal(hidden.visible, false);
});
test("identity trace stops at the relevant invalid transaction or exchange", () => {
  assert.equal(identityTrace("valid").length, 5);
  assert.match(identityTrace("valid").at(-1).value, /validate identity claims/);
  assert.equal(identityTrace("state-mismatch").length, 3);
  assert.match(identityTrace("state-mismatch").at(-1).value, /Rejected.*state mismatch/);
  assert.match(identityTrace("verifier-mismatch").at(-1).value, /Rejected.*verifier mismatch/);
});
test("cookie attributes keep acceptance, sending and script access separate", () => {
  assert.equal(cookieDecision("same-site", "lax", true, true).sent, true);
  assert.equal(cookieDecision("cross-site-post", "lax", true, true).sent, false);
  assert.equal(cookieDecision("cross-site-navigation", "lax", true, true).sent, true);
  assert.equal(cookieDecision("cross-site-navigation", "strict", true, true).sent, false);
  assert.equal(cookieDecision("http", "lax", true, true).sent, false);
  assert.equal(cookieDecision("cross-site-post", "none", false, true).accepted, false);
  assert.equal(cookieDecision("cross-site-post", "none", true, true).sent, true);
  assert.equal(cookieDecision("same-site", "lax", true, false).readable, true);
  assert.equal(cookieDecision("same-site", "lax", true, true).readable, false);
});
test("browser reading and server anti-forgery decisions are distinct", () => {
  assert.equal(requestDecision("same-origin", true, false).status, 200);
  assert.equal(requestDecision("same-origin", false, true).status, 403);
  assert.equal(requestDecision("other-origin", true, false).readable, false);
  assert.equal(requestDecision("other-origin", true, true).readable, true);
  assert.equal(requestDecision("other-origin", true, true).status, 403);
});
test("each browser protection explains its own boundary", () => {
  for (const kind of ["scripts", "html", "integrity", "frames", "camera"]) {
    const active = protectionDecision(kind, true);
    const inactive = protectionDecision(kind, false);
    assert.equal(active.control, inactive.control);
    assert.notEqual(active.result, inactive.result);
  }
  assert.match(protectionDecision("integrity", true).result, /mismatched resource/);
  assert.match(protectionDecision("camera", false).result, /user permission/);
});
test("outbound policy denies non-approved destinations and redirect targets", () => {
  assert.equal(outboundDecision("approved", true).allowed, true);
  assert.equal(outboundDecision("unapproved", true).allowed, false);
  assert.equal(outboundDecision("redirect", true).allowed, false);
  assert.equal(outboundDecision("redirect", false).allowed, true);
});
test("privacy separates required fields, consent and unnecessary data", () => {
  const minimized = privacyDecision(false, true);
  assert.equal(minimized.total, 2);
  assert.deepEqual(minimized.optional, []);
  assert.deepEqual(minimized.unnecessary, []);
  assert.equal(privacyDecision(true, true).total, 3);
  assert.equal(privacyDecision(false, false).unnecessary.length, 3);
  assert.deepEqual(privacyDecision(false, false).optional, []);
});
