import assert from "node:assert/strict";
import { test } from "node:test";
import {
  actionContract,
  semanticTokens,
  contrastRatio,
  spacingTokens,
  createForm,
  validateDraft,
  formReducer,
  boardItems,
  moveItem,
  releasedContract,
  compareContract,
} from "../src/lib/ui-architecture-lab.ts";

test("action states preserve intent and prevent pending or disabled activation", () => {
  assert.deepEqual(actionContract("danger", "ready", "Delete"), {
    intent: "danger",
    disabled: false,
    busy: false,
    label: "Delete",
  });
  assert.equal(actionContract("primary", "pending", "Save").busy, true);
  assert.equal(actionContract("primary", "pending", "Save").disabled, true);
  assert.equal(actionContract("secondary", "disabled", "Save").disabled, true);
});
test("all brand and theme color pairs meet normal-text contrast", () => {
  for (const brand of ["teal", "indigo"])
    for (const theme of ["light", "dark"]) {
      const t = semanticTokens(brand, theme);
      for (const pair of [
        [t.text, t.surface],
        [t.muted, t.surface],
        [t.onPrimary, t.primary],
        [t.danger, t.surface],
        [t.text, t.subtle],
        [t.muted, t.subtle],
      ])
        assert.ok(contrastRatio(...pair) >= 4.5, pair.join(" "));
    }
});
test("contrast calculation handles reference colors", () => {
  assert.equal(contrastRatio("#ffffff", "#ffffff"), 1);
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.throws(() => contrastRatio("red", "#ffffff"));
});
test("density values and brand changes are independent", () => {
  assert.deepEqual(spacingTokens("compact"), { gap: 8, padding: 12, radius: 6 });
  assert.deepEqual(spacingTokens("comfortable"), { gap: 16, padding: 20, radius: 10 });
  assert.equal(semanticTokens("teal", "light").surface, semanticTokens("indigo", "light").surface);
  assert.notEqual(
    semanticTokens("teal", "light").primary,
    semanticTokens("indigo", "light").primary,
  );
});
test("draft validation checks length and real calendar dates", () => {
  assert.deepEqual(validateDraft({ title: "  ", due: "" }), {
    title: "Enter a task title.",
    due: "Choose a due date.",
  });
  assert.ok(validateDraft({ title: "AB", due: "2026-02-30" }).due);
  assert.ok(validateDraft({ title: "a".repeat(61), due: "2026-12-10" }).title);
  assert.deepEqual(validateDraft({ title: " Review ", due: "2028-02-29" }), {});
});
test("invalid submission preserves the draft", () => {
  const s = formReducer(createForm(), { type: "submit" });
  assert.equal(s.phase, "editing");
  assert.equal(Object.keys(s.errors).length, 2);
  assert.equal(s.draft.title, "");
});
test("submission locks edits and guards repeated submits", () => {
  let s = createForm();
  s = formReducer(s, { type: "edit", field: "title", value: "Release" });
  s = formReducer(s, { type: "edit", field: "due", value: "2026-12-10" });
  s = formReducer(s, { type: "submit" });
  assert.equal(s.phase, "pending");
  assert.equal(formReducer(s, { type: "submit" }), s);
  assert.equal(formReducer(s, { type: "edit", field: "title", value: "Other" }), s);
});
test("rejection preserves draft and allows successful retry", () => {
  let s = createForm();
  s = formReducer(s, { type: "edit", field: "title", value: "Release" });
  s = formReducer(s, { type: "edit", field: "due", value: "2026-12-10" });
  s = formReducer(s, { type: "submit" });
  s = formReducer(s, { type: "resolve", accepted: false });
  assert.equal(s.phase, "rejected");
  assert.equal(s.draft.title, "Release");
  assert.ok(s.errors.title);
  s = formReducer(s, { type: "edit", field: "title", value: "New release" });
  assert.equal(s.errors.title, undefined);
  s = formReducer(s, { type: "submit" });
  s = formReducer(s, { type: "resolve", accepted: true });
  assert.equal(s.phase, "saved");
  assert.equal(formReducer(s, { type: "submit" }), s);
});
test("reordering uses stable identities and rejects invalid boundary moves", () => {
  const next = moveItem(boardItems, "build", -1);
  assert.deepEqual(
    next.map((x) => x.id),
    ["build", "design", "test"],
  );
  assert.equal(next[0], boardItems[1]);
  assert.equal(moveItem(next, "build", -1), next);
  assert.equal(moveItem(next, "missing", 1), next);
  assert.deepEqual(
    boardItems.map((x) => x.id),
    ["design", "build", "test"],
  );
});
test("contract comparison distinguishes visual review from breaking changes", () => {
  assert.equal(compareContract(releasedContract).needsReview, false);
  const visual = compareContract({ ...releasedContract, gap: 16 });
  assert.equal(visual.breaking, false);
  assert.equal(visual.needsReview, true);
  assert.equal(compareContract({ ...releasedContract, event: "onClick" }).breaking, true);
  assert.equal(compareContract({ ...releasedContract, minTarget: 28 }).needsReview, true);
});
