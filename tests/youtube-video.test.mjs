import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { chapters, moduleSlugs } from "../src/lib/curriculum.ts";
import { youtubeVideoUrls } from "../src/lib/youtube-video.ts";

test("video IDs produce fixed privacy-enhanced URLs", () => {
  const urls = youtubeVideoUrls("x3c1ih2NJEg");
  assert.ok(urls);
  assert.equal(urls.watch, "https://www.youtube.com/watch?v=x3c1ih2NJEg");
  const embed = new URL(urls.embed);
  assert.equal(embed.origin, "https://www.youtube-nocookie.com");
  assert.equal(embed.pathname, "/embed/x3c1ih2NJEg");
  assert.equal(embed.searchParams.get("autoplay"), "0");
  assert.equal(embed.searchParams.get("cc_load_policy"), "1");
});

test("invalid video IDs cannot become arbitrary frame destinations", () => {
  for (const value of [
    "",
    "short",
    "x3c1ih2NJEg\n",
    "https://example.com",
    "x3c1ih2NJEg?autoplay=1",
    "../anything",
    "abcdefghij/",
  ]) {
    assert.equal(youtubeVideoUrls(value), null);
  }
  assert.ok(youtubeVideoUrls("ab_C-def123"));
});

test("each registered chapter video uses a valid literal ID", () => {
  const found = new Set();
  for (const chapter of chapters) {
    const path =
      "content/handbook/" + moduleSlugs[chapter.moduleId - 1] + "/" + chapter.slug + ".mdx";
    const content = readFileSync(path, "utf8");
    for (const block of content.matchAll(/<YouTubeVideo\b[\s\S]*?\/>/g)) {
      const id = block[0].match(/videoId="([^"]+)"/)?.[1];
      assert.ok(id && youtubeVideoUrls(id), path);
      assert.match(block[0], /title="[^"]+"/);
      assert.match(block[0], /channel="[^"]+"/);
      assert.match(block[0], /description="[^"]+"/);
      found.add(chapter.id);
    }
  }
  for (const id of ["01.01", "01.02", "01.03", "19.01", "19.02", "19.03"])
    assert.ok(found.has(id), id);
});
