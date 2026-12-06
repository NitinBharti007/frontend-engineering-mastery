import assert from "node:assert/strict";
import { test } from "node:test";
import {
  supportedLocale,
  negotiateLocale,
  resolveMessage,
  pluralExample,
  numberExamples,
  dateExample,
  localizedSearch,
  initialSwitch,
  requestSwitch,
  finishSwitch,
  catalogKey,
  readCatalog,
  localizedRoute,
  textDirection,
  sampleAmount,
} from "../src/lib/localization-lab.ts";

test("locale normalization validates tags and matches configured regional fallback", () => {
  assert.equal(supportedLocale("EN-us"), "en-US");
  assert.equal(supportedLocale("en-IN-u-nu-latn"), "en-IN");
  assert.equal(supportedLocale("en-GB"), "en-US");
  assert.equal(supportedLocale("ar"), "ar-EG");
  for (const tag of ["en_US", "bad_tag", "", "ja-JP", "zh-Hant-TW"])
    assert.equal(supportedLocale(tag), undefined);
});
test("negotiation follows route, saved preference, ordered browser values and default", () => {
  assert.deepEqual(negotiateLocale("de-DE", "hi-IN", ["en-IN"]), {
    locale: "de-DE",
    source: "url",
    requested: "de-DE",
  });
  assert.equal(negotiateLocale("ja-JP", "hi-IN", ["de-DE"]).source, "saved");
  assert.deepEqual(negotiateLocale("", "", "fr-CA de-DE".split(" ")), {
    locale: "de-DE",
    source: "browser",
    requested: "de-DE",
  });
  assert.deepEqual(negotiateLocale("", "", ["en-GB", "ar-EG"]), {
    locale: "en-US",
    source: "browser",
    requested: "en-GB",
  });
  assert.equal(negotiateLocale("ja-JP", "bad_tag", ["fr-CA"]).source, "default");
});
test("message resolution reports the actual language and substitutes the name literally", () => {
  assert.deepEqual(resolveMessage("hi-IN", "share"), {
    locale: "en-US",
    template: "Share workspace",
    text: "Share workspace",
    fallback: true,
  });
  assert.equal(resolveMessage("hi-IN", "save").fallback, false);
  assert.equal(resolveMessage("de-DE", "greeting", "$& <Asha>").text, "Willkommen, $& <Asha>!");
  assert.equal(resolveMessage("ar-EG", "greeting").locale, "ar-EG");
  assert.equal(resolveMessage("sv-SE", "heading").locale, "en-US");
});
test("real plural rules distinguish Arabic cardinal and English ordinal categories", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 11, 100].map((count) => pluralExample("ar-EG", count, "cardinal").category),
    ["zero", "one", "two", "few", "many", "other"],
  );
  assert.deepEqual(
    [1, 2, 3, 11, 21, 22].map((count) => pluralExample("en-US", count, "ordinal").text),
    ["1st", "2nd", "3rd", "11th", "21st", "22nd"],
  );
  assert.equal(pluralExample("en-US", 1, "cardinal").text, "1 task");
  assert.equal(pluralExample("en-US", 2, "cardinal").text, "2 tasks");
});
test("formatting preserves the supplied amount and applies grouping, fraction digits and percentage", () => {
  assert.equal(sampleAmount, 1234567.89);
  assert.equal(numberExamples("en-US", "USD").number, "1,234,567.89");
  assert.equal(numberExamples("en-IN", "INR").number, "12,34,567.89");
  assert.equal(numberExamples("de-DE", "EUR").number, "1.234.567,89");
  assert.equal(numberExamples("en-US", "USD").percent, "12.5%");
  assert.equal(
    numberExamples("en-US", "JPY", 1234.5).money,
    new Intl.NumberFormat("en-US", { style: "currency", currency: "JPY" }).format(1234.5),
  );
  assert.equal(numberExamples("en-US", "JPY").number, numberExamples("en-US", "USD").number);
});
test("fixed instants preserve identity and exercise seasonal offsets and daylight-saving boundaries", () => {
  const winter = dateExample("en-US", "America/New_York", "winter");
  assert.equal(winter.wallTime, "10:00");
  assert.equal(dateExample("hi-IN", "Asia/Kolkata", "winter").wallTime, "20:30");
  assert.equal(dateExample("de-DE", "UTC", "winter").iso, winter.iso);
  assert.equal(dateExample("en-US", "America/New_York", "summer").wallTime, "11:00");
  assert.equal(dateExample("en-US", "America/New_York", "beforeGap").wallTime, "01:59");
  assert.equal(dateExample("en-US", "America/New_York", "afterGap").wallTime, "03:00");
  const first = dateExample("en-US", "America/New_York", "firstRepeat");
  const second = dateExample("en-US", "America/New_York", "secondRepeat");
  assert.equal(first.wallTime, "01:30");
  assert.equal(second.wallTime, "01:30");
  assert.notEqual(first.iso, second.iso);
  assert.equal(Date.parse(second.iso) - Date.parse(first.iso), 3600000);
});
test("direction is an explicit policy for supported demonstration locales", () => {
  assert.equal(textDirection("ar-EG"), "rtl");
  for (const locale of ["en-US", "en-IN", "hi-IN", "de-DE", "sv-SE", "tr-TR"])
    assert.equal(textDirection(locale), "ltr");
});
test("locale-aware exact matching respects case, accent, canonical equivalence and sorting", () => {
  assert.deepEqual(
    new Set(localizedSearch("en-US", "cafe", "base").map((item) => item.id)),
    new Set(["g", "h", "i"]),
  );
  assert.deepEqual(
    localizedSearch("en-US", "Cafe", "variant").map((item) => item.id),
    ["i"],
  );
  assert.deepEqual(
    localizedSearch("en-US", "Cafe\u0301", "variant").map((item) => item.id),
    ["h"],
  );
  assert.deepEqual(
    localizedSearch("tr-TR", "ipek", "base").map((item) => item.id),
    ["f"],
  );
  assert.deepEqual(localizedSearch("en-US", "no match", "base"), []);
  const english = localizedSearch("en-US", "", "base").map((item) => item.id);
  const swedish = localizedSearch("sv-SE", "", "base").map((item) => item.id);
  assert.ok(english.indexOf("a") < english.indexOf("c"));
  assert.ok(swedish.indexOf("a") > swedish.indexOf("c"));
});
test("latest language request wins even when responses arrive out of order", () => {
  const first = requestSwitch(initialSwitch, "de-DE");
  const second = requestSwitch(first, "ar-EG");
  assert.equal(second.active, "en-US");
  assert.equal(second.saved, "en-US");
  const accepted = finishSwitch(second, 2, true);
  assert.equal(accepted.active, "ar-EG");
  assert.equal(accepted.saved, "ar-EG");
  const stale = finishSwitch(accepted, 1, true);
  assert.equal(stale.active, "ar-EG");
  assert.equal(stale.saved, "ar-EG");
  assert.equal(stale.pending.length, 0);
  assert.match(stale.notice, /Ignored stale/);
  assert.equal(finishSwitch(stale, 1, true), stale);
});
test("latest failure preserves the previous usable locale and rejects earlier responses", () => {
  const older = requestSwitch(initialSwitch, "de-DE");
  const newer = requestSwitch(older, "ar-EG");
  const failed = finishSwitch(newer, 2, false);
  assert.equal(failed.active, "en-US");
  assert.equal(failed.saved, "en-US");
  assert.match(failed.notice, /Could not load/);
  assert.equal(finishSwitch(failed, 1, true).active, "en-US");
});
test("versioned resource identity separates locale, namespace and version", () => {
  assert.notEqual(catalogKey("de-DE", "v1"), catalogKey("ar-EG", "v1"));
  assert.notEqual(catalogKey("de-DE", "v1"), catalogKey("de-DE", "v2"));
  assert.notEqual(catalogKey("de-DE", "v1"), catalogKey("de-DE", "v1", "account"));
  const first = readCatalog({}, "de-DE", "v1");
  assert.equal(first.hit, false);
  const second = readCatalog(first.cache, "de-DE", "v1");
  assert.equal(second.hit, true);
  const third = readCatalog(second.cache, "ar-EG", "v1");
  const fourth = readCatalog(third.cache, "de-DE", "v2");
  assert.equal(third.hit, false);
  assert.equal(fourth.hit, false);
  assert.equal(Object.keys(fourth.cache).length, 3);
  assert.equal(localizedRoute("de-DE"), "/de-DE/tasks");
  assert.equal(localizedRoute("de-DE", "release notes"), "/de-DE/release%20notes");
});
