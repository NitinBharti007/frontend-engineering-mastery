import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import {
  adjacentChapters,
  chapters,
  chapterHref,
  chaptersForModule,
  moduleSlugs,
  volumes,
} from "../src/lib/curriculum.ts";
import { searchHandbook } from "../src/lib/navigation.ts";
import { phases } from "../src/lib/core-data.ts";

test("eight volumes cover twenty unique module IDs and slugs", () => {
  assert.equal(volumes.length, 8);
  assert.equal(moduleSlugs.length, 20);
  assert.equal(new Set(moduleSlugs).size, 20);
  assert.deepEqual(
    volumes.flatMap((volume) => [...volume.moduleIds]),
    Array.from({ length: 20 }, (_, i) => i + 1),
  );
});

test("published chapter IDs, slugs and source files agree", () => {
  assert.equal(new Set(chapters.map((chapter) => chapter.id)).size, chapters.length);
  assert.equal(new Set(chapters.map(chapterHref)).size, chapters.length);
  for (const chapter of chapters) {
    assert.ok(chapter.id.startsWith(String(chapter.moduleId).padStart(2, "0") + "."));
    const path =
      "content/handbook/" + moduleSlugs[chapter.moduleId - 1] + "/" + chapter.slug + ".mdx";
    assert.ok(existsSync(path), path);
    assert.ok(readFileSync(path, "utf8").includes("title: " + chapter.title), path);
  }
});

test("chapter navigation has correct boundaries and no planned dead links", () => {
  assert.equal(chaptersForModule(1).length, 3);
  assert.equal(chaptersForModule(2).length, 0);
  assert.deepEqual(
    chaptersForModule(9).map((chapter) => chapter.id),
    ["09.01", "09.02", "09.03", "09.04"],
  );
  assert.equal(adjacentChapters("09.01").previous, undefined);
  assert.equal(adjacentChapters("09.01").next.id, "09.02");
  assert.equal(adjacentChapters("09.02").previous.id, "09.01");
  assert.equal(adjacentChapters("09.02").next.id, "09.03");
  assert.equal(adjacentChapters("09.03").previous.id, "09.02");
  assert.equal(adjacentChapters("09.03").next.id, "09.04");
  assert.equal(adjacentChapters("09.04").previous.id, "09.03");
  assert.equal(adjacentChapters("09.04").next, undefined);
  assert.equal(adjacentChapters("01.01").previous, undefined);
  assert.equal(adjacentChapters("01.01").next.id, "01.02");
  assert.equal(adjacentChapters("01.02").previous.id, "01.01");
  assert.equal(adjacentChapters("01.02").next.id, "01.03");
  assert.equal(adjacentChapters("01.03").previous.id, "01.02");
  assert.equal(adjacentChapters("01.03").next, undefined);
  assert.equal(chaptersForModule(19)[0].id, "19.01");
  assert.equal(adjacentChapters("19.01").previous, undefined);
  assert.equal(adjacentChapters("19.01").next.id, "19.02");
  assert.equal(adjacentChapters("19.02").previous.id, "19.01");
  assert.equal(adjacentChapters("19.02").next.id, "19.03");
  assert.equal(adjacentChapters("19.03").previous.id, "19.02");
  assert.equal(adjacentChapters("19.03").next.id, "19.04");
  assert.equal(adjacentChapters("19.04").previous.id, "19.03");
  assert.equal(adjacentChapters("19.04").next.id, "19.05");
  assert.equal(adjacentChapters("19.05").previous.id, "19.04");
  assert.equal(adjacentChapters("19.05").next.id, "19.06");
  assert.equal(adjacentChapters("19.06").previous.id, "19.05");
  assert.equal(adjacentChapters("19.06").next.id, "19.07");
  assert.equal(adjacentChapters("19.07").previous.id, "19.06");
  assert.equal(adjacentChapters("19.07").next.id, "19.08");
  assert.equal(adjacentChapters("19.08").previous.id, "19.07");
  assert.equal(adjacentChapters("19.08").next.id, "19.09");
  assert.equal(adjacentChapters("19.09").previous.id, "19.08");
  assert.equal(adjacentChapters("19.09").next.id, "19.10");
  assert.equal(adjacentChapters("19.10").previous.id, "19.09");
  assert.equal(adjacentChapters("19.10").next.id, "19.11");
  assert.equal(adjacentChapters("19.11").previous.id, "19.10");
  assert.equal(adjacentChapters("19.11").next.id, "19.12");
  assert.equal(adjacentChapters("19.12").previous.id, "19.11");
  assert.equal(adjacentChapters("19.12").next.id, "19.13");
  assert.equal(adjacentChapters("19.13").previous.id, "19.12");
  assert.equal(adjacentChapters("19.13").next.id, "19.14");
  assert.equal(adjacentChapters("19.14").previous.id, "19.13");
  assert.equal(adjacentChapters("19.14").next.id, "19.15");
  assert.equal(adjacentChapters("19.15").previous.id, "19.14");
  assert.equal(adjacentChapters("19.15").next.id, "19.16");
  assert.equal(adjacentChapters("19.16").previous.id, "19.15");
  assert.equal(adjacentChapters("19.16").next.id, "19.17");
  assert.equal(adjacentChapters("19.17").previous.id, "19.16");
  assert.equal(adjacentChapters("19.17").next.id, "19.18");
  assert.equal(adjacentChapters("19.18").previous.id, "19.17");
  assert.equal(adjacentChapters("19.18").next.id, "19.19");
  assert.equal(adjacentChapters("19.19").previous.id, "19.18");
  assert.equal(adjacentChapters("19.19").next.id, "19.20");
  assert.equal(adjacentChapters("19.20").previous.id, "19.19");
  assert.equal(adjacentChapters("19.20").next.id, "19.21");
  assert.equal(adjacentChapters("19.21").previous.id, "19.20");
  assert.equal(adjacentChapters("19.21").next.id, "19.22");
  assert.equal(adjacentChapters("19.22").previous.id, "19.21");
  assert.equal(adjacentChapters("19.22").next.id, "19.23");
  assert.equal(adjacentChapters("19.23").previous.id, "19.22");
  assert.equal(adjacentChapters("19.23").next.id, "19.24");
  assert.equal(adjacentChapters("19.24").previous.id, "19.23");
  assert.equal(adjacentChapters("19.24").next.id, "19.25");
  assert.equal(adjacentChapters("19.25").previous.id, "19.24");
  assert.equal(adjacentChapters("19.25").next.id, "19.26");
  assert.equal(adjacentChapters("19.26").previous.id, "19.25");
  assert.equal(adjacentChapters("19.26").next.id, "19.27");
  assert.equal(adjacentChapters("19.27").previous.id, "19.26");
  assert.equal(adjacentChapters("19.27").next.id, "19.28");
  assert.equal(adjacentChapters("19.28").previous.id, "19.27");
  assert.equal(adjacentChapters("19.28").next.id, "19.29");
  assert.equal(adjacentChapters("19.29").previous.id, "19.28");
  assert.equal(adjacentChapters("19.29").next.id, "19.30");
  assert.equal(adjacentChapters("19.30").previous.id, "19.29");
  assert.equal(adjacentChapters("19.30").next.id, "19.31");
  assert.equal(adjacentChapters("19.31").previous.id, "19.30");
  assert.equal(adjacentChapters("19.31").next.id, "19.32");
  assert.equal(adjacentChapters("19.32").previous.id, "19.31");
  assert.equal(adjacentChapters("19.32").next.id, "19.33");
  assert.equal(adjacentChapters("19.33").previous.id, "19.32");
  assert.equal(adjacentChapters("19.33").next.id, "19.34");
  assert.equal(adjacentChapters("19.34").previous.id, "19.33");
  assert.equal(adjacentChapters("19.34").next.id, "19.35");
  assert.equal(adjacentChapters("19.35").previous.id, "19.34");
  assert.equal(adjacentChapters("19.35").next.id, "19.36");
  assert.equal(adjacentChapters("19.36").previous.id, "19.35");
  assert.equal(adjacentChapters("19.36").next.id, "19.37");
  assert.equal(adjacentChapters("19.37").previous.id, "19.36");
  assert.equal(adjacentChapters("19.37").next.id, "19.38");
  assert.equal(adjacentChapters("19.38").previous.id, "19.37");
  assert.equal(adjacentChapters("19.38").next, undefined);
  assert.equal(chaptersForModule(19).length, 38);
  assert.deepEqual(adjacentChapters("bad"), { previous: undefined, next: undefined });
});

test("compiled chapter search entries participate in the existing keyboard search", () => {
  const entry = {
    href: chapterHref(chapters[0]),
    label: chapters[0].title,
    detail: "Chapter 01.01",
    keywords: "packet switching request journey",
  };
  assert.equal(searchHandbook("packet switching", [entry])[0]?.href, entry.href);
  assert.equal(searchHandbook("", [entry]).length, 26);
});

test("intensive plan covers thirty consecutive study days and all twenty modules", () => {
  let nextDay = 1;
  for (const phase of phases) {
    const match = /^Days (\d+)–(\d+)$/.exec(phase.days);
    assert.ok(match, phase.days);
    const start = Number(match[1]);
    const end = Number(match[2]);
    assert.equal(start, nextDay);
    assert.ok(end >= start);
    nextDay = end + 1;
  }
  assert.equal(nextDay, 31);
  assert.deepEqual(
    phases.flatMap((phase) => [...phase.ids]),
    Array.from({ length: 20 }, (_, i) => i + 1),
  );
  assert.equal(
    phases.reduce((total, phase) => total + Number.parseInt(phase.weeks, 10), 0),
    28,
  );
});
