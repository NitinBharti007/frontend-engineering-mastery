import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { chapters, moduleSlugs } from "../src/lib/curriculum.ts";
import { engineeringLabs } from "../src/lib/engineering-labs.ts";

test("every engineering lab has a unique stable anchor wrapping its published component", () => {
  const anchors = new Set();
  let count = 0;
  for (const [id, labs] of Object.entries(engineeringLabs)) {
    const chapter = chapters.find((item) => item.id === id);
    assert.ok(chapter, id);
    const source = readFileSync(
      "content/handbook/" + moduleSlugs[chapter.moduleId - 1] + "/" + chapter.slug + ".mdx",
      "utf8",
    );
    for (const [anchor, label, component] of labs) {
      assert.ok(label.trim());
      assert.match(anchor, /^lab-[a-z0-9-]+$/);
      assert.ok(!anchors.has(anchor), "Duplicate lab anchor: " + anchor);
      anchors.add(anchor);
      assert.equal(source.split('id="' + anchor + '"').length, 2, anchor);
      const wrapper =
        '<div id="' +
        anchor +
        '" className="engineering-lab-anchor">\n  <' +
        component +
        " />\n</div>";
      assert.ok(source.includes(wrapper), id + " / " + label);
      count++;
    }
  }
  assert.equal(count, 102);
});
