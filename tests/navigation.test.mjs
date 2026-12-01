import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import {
  isRouteActive,
  moduleAnchor,
  modules,
  searchHandbook,
  searchItems,
} from "../src/lib/navigation.ts";

test("all 20 modules have stable, unique anchors", () => {
  assert.equal(modules.length, 20);
  assert.deepEqual(
    modules.map(({ id }) => id),
    Array.from({ length: 20 }, (_, index) => index + 1),
  );
  assert.equal(moduleAnchor(1), "module-01");
  assert.equal(moduleAnchor(20), "module-20");
  assert.equal(new Set(modules.map(({ id }) => moduleAnchor(id))).size, 20);
});

test("all 25 indexed destinations are unique and route files exist", () => {
  assert.equal(searchItems.length, 25);
  assert.equal(new Set(searchItems.map(({ href }) => href)).size, searchItems.length);
  for (const { href } of searchItems) {
    const path = href.split("#")[0];
    assert.ok(existsSync("src/app" + (path === "/" ? "" : path) + "/page.tsx"), href);
  }
});

test("search supports case-insensitive multiword queries and empty results", () => {
  assert.equal(searchHandbook("  EVENT loop ")[0]?.href, "/roadmap#module-06");
  assert.ok(searchHandbook("closures").some(({ href }) => href === "/roadmap#module-05"));
  assert.equal(searchHandbook("does-not-exist").length, 0);
  assert.ok(searchItems.every(({ href }) => !href.startsWith("/playground")));
  assert.equal(searchHandbook("").length, 25);
});

test("route matching respects segment boundaries and excludes hash shortcuts", () => {
  assert.ok(isRouteActive("/", "/"));
  assert.ok(isRouteActive("/learn/chapter", "/learn"));
  assert.ok(!isRouteActive("/learning", "/learn"));
  assert.ok(!isRouteActive("/learn", "/"));
  assert.ok(!isRouteActive("/learn", "/learn#closures"));
});
