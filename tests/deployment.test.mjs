import assert from "node:assert/strict";
import { test } from "node:test";
import { deploymentPolicy, publicOrigin } from "../src/lib/deployment-model.ts";

const production = {
  VERCEL: "1",
  VERCEL_ENV: "production",
  SITE_URL: "https://example.com",
  AUTH_SITE_URL: "https://example.com",
  SITE_INDEXABLE: "1",
  PRODUCTION_ACCOUNTS_ENABLED: "1",
};

test("production origin rejects paths, credentials and non-HTTPS URLs", () => {
  for (const value of [
    undefined,
    "",
    "http://example.com",
    "https://localhost",
    "https://a:b@example.com",
    "https://example.com/path",
    "https://example.com?x=1",
    "https://example.com/#x",
  ]) {
    assert.equal(publicOrigin(value), null);
  }
  assert.equal(publicOrigin("https://example.com/"), "https://example.com");
});

test("preview always disables indexing and account access", () => {
  assert.deepEqual(deploymentPolicy({ ...production, VERCEL_ENV: "preview" }), {
    origin: "https://example.com",
    index: false,
    accounts: false,
  });
  assert.equal(deploymentPolicy({ VERCEL: "1" }).accounts, false);
});

test("production indexing and accounts require independent opt-ins and matching origins", () => {
  assert.equal(deploymentPolicy(production).index, true);
  assert.equal(deploymentPolicy(production).accounts, true);
  assert.equal(deploymentPolicy({ ...production, SITE_INDEXABLE: "0" }).index, false);
  assert.equal(
    deploymentPolicy({ ...production, PRODUCTION_ACCOUNTS_ENABLED: "0" }).accounts,
    false,
  );
  assert.equal(
    deploymentPolicy({ ...production, AUTH_SITE_URL: "https://other.example.com" }).accounts,
    false,
  );
  assert.equal(deploymentPolicy({ ...production, SITE_URL: "" }).index, false);
  assert.equal(deploymentPolicy({}).accounts, true);
});
