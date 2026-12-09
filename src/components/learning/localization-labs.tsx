"use client";

import { useId, useRef, useState } from "react";
import {
  catalogKey,
  dateExample,
  defaultLocale,
  finishSwitch,
  initialSwitch,
  localeLabels,
  localizedRoute,
  localizedSearch,
  negotiateLocale,
  numberExamples,
  pluralExample,
  readCatalog,
  requestSwitch,
  resolveMessage,
  sampleAmount,
  textDirection,
  type CacheState,
  type CatalogVersion,
  type Currency,
  type InstantKey,
  type Locale,
  type MessageId,
  type PluralKind,
  type SearchSensitivity,
  type Zone,
} from "@/lib/localization-lab";
import { StoryBeat } from "./learning-story";
import type { ReactNode } from "react";

const primary = "fem-action fem-action-primary core-smallbtn";
const secondary = "fem-action core-smallbtn";
function Workshop({
  label,
  title,
  instructions,
  children,
}: {
  label: string;
  title: string;
  instructions: string;
  children: ReactNode;
}) {
  return (
    <section className="core-panel mdx-interaction web-lab" aria-label={label}>
      <div className="story-mission">
        <span className="eyebrow">Internationalization · Guided experiment</span>
        <strong>{title}</strong>
        <p>{instructions}</p>
      </div>
      {children}
    </section>
  );
}
function Choices<T extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="story-choice-grid" role="group" aria-label={label}>
      {choices.map(([id, text]) => (
        <button
          key={id}
          type="button"
          className={secondary}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
function Reset({ onReset }: { onReset: () => void }) {
  return (
    <div className="story-action-row">
      <button type="button" className={secondary} onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
function Insight({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="story-insight">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

const commonLocales: readonly (readonly [Locale, string])[] = [
  ["en-US", "English (US)"],
  ["en-IN", "English (India)"],
  ["hi-IN", "Hindi"],
  ["de-DE", "German"],
  ["ar-EG", "Arabic"],
];

export function LocaleNegotiationLab() {
  const [route, setRoute] = useState<"none" | "de-DE" | "ja-JP">("none");
  const [saved, setSaved] = useState<"none" | "hi-IN" | "en-IN">("none");
  const [browser, setBrowser] = useState<"german" | "english" | "unsupported">("german");
  const browserTags =
    browser === "german"
      ? ["fr-CA", "de-DE"]
      : browser === "english"
        ? ["en-GB", "ar-EG"]
        : ["bad_tag", "ja-JP"];
  const result = negotiateLocale(
    route === "none" ? "" : route,
    saved === "none" ? "" : saved,
    browserTags,
  );
  return (
    <Workshop
      label="Locale negotiation lab"
      title="Find the first supported locale using an explicit preference order"
      instructions="Choose a route, saved preference and ordered browser-language fixture. Predict which source wins. Unsupported or malformed requests are skipped; the supported language fallback is a TaskSpace policy. Nothing changes the language of this handbook."
    >
      <StoryBeat
        person="asha"
        pose="think"
        quote="When I open a German link, the page should respect that choice, even if my saved preference is Hindi."
      />
      <Choices
        label="Requested route"
        choices={[
          ["none", "No locale in route"],
          ["de-DE", "German route"],
          ["ja-JP", "Unsupported route"],
        ]}
        value={route}
        onChange={setRoute}
      />
      <Choices
        label="Saved preference"
        choices={[
          ["none", "No preference"],
          ["hi-IN", "Saved Hindi"],
          ["en-IN", "Saved English (India)"],
        ]}
        value={saved}
        onChange={setSaved}
      />
      <Choices
        label="Browser-language fixture"
        choices={[
          ["german", "French then German"],
          ["english", "UK English then Arabic"],
          ["unsupported", "No supported tag"],
        ]}
        value={browser}
        onChange={setBrowser}
      />
      <ol className="l10n-trace">
        {(
          [
            ["url", "Route", route === "none" ? "Not supplied" : route],
            ["saved", "Saved preference", saved === "none" ? "Not supplied" : saved],
            ["browser", "Browser languages", browserTags.join(" → ")],
            ["default", "Product default", defaultLocale],
          ] as const
        ).map(([source, label, value]) => (
          <li key={source} data-winner={result.source === source}>
            <strong>{label}</strong>
            <code>{value}</code>
            <span>{result.source === source ? "Selected source" : "Candidate source"}</span>
          </li>
        ))}
      </ol>
      <div className="story-insight" role="status">
        <strong>
          {localeLabels[result.locale]} · {result.locale}
        </strong>
        <p>
          Source: {result.source}.{" "}
          {result.source === "url"
            ? "The supported explicit route takes priority. "
            : result.source === "saved"
              ? "The saved preference takes priority over browser tags. "
              : result.source === "default"
                ? "No supported preference was found. "
                : "Browser preferences supplied the match. "}
          {result.requested && result.requested !== result.locale
            ? "Requested " + result.requested + "; applied configured language fallback."
            : "Used a supported locale."}
        </p>
      </div>
      <Reset
        onReset={() => {
          setRoute("none");
          setSaved("none");
          setBrowser("german");
        }}
      />
    </Workshop>
  );
}

export function MessageCatalogLab() {
  const [locale, setLocale] = useState<Locale>("hi-IN");
  const [message, setMessage] = useState<MessageId>("share");
  const [name, setName] = useState("Asha");
  const id = useId();
  const resolved = resolveMessage(locale, message, name);
  return (
    <Workshop
      label="Message catalog lab"
      title="Resolve a stable message identifier, translate its complete template and recover a missing key"
      instructions="Hindi deliberately has no share message. Select Share workspace and observe the fallback language; switch to German or Arabic to find a translated entry. Choose Greeting and edit the fictional name to inspect safe text interpolation."
    >
      <StoryBeat
        person="ravi"
        pose={resolved.fallback ? "think" : "explain"}
        quote="Translate the complete message, not pieces of an English sentence."
      />
      <Choices label="Catalog locale" choices={commonLocales} value={locale} onChange={setLocale} />
      <Choices
        label="Message identifier"
        choices={[
          ["heading", "Workspace heading"],
          ["save", "Save draft"],
          ["share", "Share workspace"],
          ["greeting", "Greeting"],
        ]}
        value={message}
        onChange={setMessage}
      />
      {message === "greeting" && (
        <label htmlFor={id} className="ds-field">
          Fictional name
          <input
            id={id}
            value={name}
            maxLength={60}
            dir="auto"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
      )}
      <div className="architecture-provider-node">
        <div className="l10n-value">
          <strong>Stable key</strong>
          <code>{message}</code>
        </div>
        <div className="l10n-value">
          <strong>Template</strong>
          <code lang={resolved.locale} dir={textDirection(resolved.locale)}>
            {resolved.template}
          </code>
        </div>
        <div className="l10n-value">
          <strong>Rendered text</strong>
          <p className="l10n-output" lang={resolved.locale} dir={textDirection(resolved.locale)}>
            {resolved.text}
          </p>
        </div>
        <p role="status">
          {resolved.fallback
            ? "Missing translation · fallback to " + resolved.locale
            : "Catalog match · " + resolved.locale}
          {resolved.fallback
            ? " · The key is unchanged; only the message language falls back."
            : " · The requested catalog supplies this key."}
        </p>
      </div>
      <Insight title="The rendered language follows the message">
        <p>
          Fallback text is marked with its own language, not the originally requested language. The
          name is rendered as text, never interpreted as markup. These are small local teaching
          catalogs.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setLocale("hi-IN");
          setMessage("share");
          setName("Asha");
        }}
      />
    </Workshop>
  );
}

export function PluralRulesLab() {
  const [locale, setLocale] = useState<"en-US" | "ar-EG">("en-US");
  const [kind, setKind] = useState<PluralKind>("cardinal");
  const [count, setCount] = useState("2");
  const result = pluralExample(locale, Number(count), kind);
  return (
    <Workshop
      label="Plural rules lab"
      title="Use the browser's plural category rather than an English-only singular rule"
      instructions="Select a language, count and cardinal or ordinal category. Predict what happens to zero, two, three and eleven in Arabic, or 21 and 22 in English ordinals. The category comes from the actual browser Internationalization API."
    >
      <Choices
        label="Plural locale"
        choices={[
          ["en-US", "English"],
          ["ar-EG", "Arabic"],
        ]}
        value={locale}
        onChange={setLocale}
      />
      <Choices
        label="Number meaning"
        choices={[
          ["cardinal", "Quantity"],
          ["ordinal", "Rank"],
        ]}
        value={kind}
        onChange={setKind}
      />
      <Choices
        label="Count"
        choices={["0", "1", "2", "3", "11", "21", "22", "100"].map(
          (value) => [value, value] as const,
        )}
        value={count}
        onChange={setCount}
      />
      <StoryBeat
        person="asha"
        pose="explain"
        quote="Two tasks in English and two tasks in Arabic do not need to follow the same grammar."
      />
      <div className="l10n-trace">
        <div className="l10n-value">
          <strong>Input count</strong>
          <code>{count}</code>
        </div>
        <div className="l10n-value">
          <strong>Category from Intl.PluralRules</strong>
          <code>{result.category}</code>
        </div>
        <div className="l10n-value">
          <strong>Localized result</strong>
          <p lang={locale} dir={textDirection(locale)} className="l10n-output">
            {result.text}
          </p>
        </div>
      </div>
      <p className="story-insight" role="status">
        Selected category: {result.category}.{" "}
        {kind === "cardinal"
          ? "The count selects a quantity form."
          : "The rank selects an ordinal form."}{" "}
        The locale determines which category applies.
      </p>
      <Reset
        onReset={() => {
          setLocale("en-US");
          setKind("cardinal");
          setCount("2");
        }}
      />
    </Workshop>
  );
}

export function NumberFormattingLab() {
  const [locale, setLocale] = useState<Locale>("en-US");
  const [currency, setCurrency] = useState<Currency>("USD");
  const values = numberExamples(locale, currency);
  return (
    <Workshop
      label="Number formatting lab"
      title="Separate a numeric amount, display locale and currency"
      instructions="The raw amount stays 1234567.89. Switch English (US) to English (India) or German to change grouping and separators. Change the currency code independently. No exchange rate or conversion is performed."
    >
      <Choices label="Display locale" choices={commonLocales} value={locale} onChange={setLocale} />
      <Choices
        label="Currency code"
        choices={[
          ["USD", "USD"],
          ["INR", "INR"],
          ["EUR", "EUR"],
          ["JPY", "JPY"],
        ]}
        value={currency}
        onChange={setCurrency}
      />
      <StoryBeat
        person="ravi"
        pose="explain"
        quote="A currency formatter changes the presentation of a value. It cannot decide the exchange rate."
      />
      <div className="l10n-value">
        <strong>Raw amount (unchanged)</strong>
        <code>{sampleAmount}</code>
      </div>
      <div className="l10n-grid">
        {(
          [
            ["Number", values.number],
            ["Currency · " + currency, values.money],
            ["Percentage · 0.125", values.percent],
            ["List of three names", values.list],
          ] as const
        ).map(([label, value]) => (
          <div className="l10n-value" key={label}>
            <strong>{label}</strong>
            <p className="l10n-output" lang={locale} dir={textDirection(locale)}>
              {value}
            </p>
          </div>
        ))}
      </div>
      <p role="status" className="story-insight">
        Display: {locale} · Currency: {currency} · Same numeric input. Formatting changes separators
        and currency display, not the stored amount or exchange rate.
      </p>
      <Reset
        onReset={() => {
          setLocale("en-US");
          setCurrency("USD");
        }}
      />
    </Workshop>
  );
}

export function TimeZoneLab() {
  const [locale, setLocale] = useState<Locale>("en-US");
  const [zone, setZone] = useState<Zone>("Asia/Kolkata");
  const [instant, setInstant] = useState<InstantKey>("winter");
  const selected = dateExample(locale, zone, instant);
  const utc = dateExample("en-US", "UTC", instant);
  return (
    <Workshop
      label="Time zone lab"
      title="Display one absolute instant using a chosen locale and time zone"
      instructions="Select the fixed winter or summer instant, or a daylight-saving boundary. Compare the stored UTC instant and the selected zone's local clock. The format is produced by the browser; no clock or location permission is used."
    >
      <Choices
        label="Fixed instant"
        choices={[
          ["winter", "January instant"],
          ["summer", "July instant"],
          ["beforeGap", "Before spring gap"],
          ["afterGap", "After spring gap"],
          ["firstRepeat", "First autumn 1:30"],
          ["secondRepeat", "Second autumn 1:30"],
        ]}
        value={instant}
        onChange={setInstant}
      />
      <Choices
        label="Time zone"
        choices={[
          ["UTC", "UTC"],
          ["Asia/Kolkata", "Kolkata"],
          ["America/New_York", "New York"],
          ["Europe/Berlin", "Berlin"],
        ]}
        value={zone}
        onChange={setZone}
      />
      <Choices
        label="Date display locale"
        choices={commonLocales}
        value={locale}
        onChange={setLocale}
      />
      <StoryBeat
        person="asha"
        pose="think"
        quote="A task can have one deadline but show a different local time to each teammate."
      />
      <div className="l10n-value">
        <strong>Stored instant (ISO string)</strong>
        <code>{selected.iso}</code>
      </div>
      <div className="l10n-grid">
        <div className="l10n-value">
          <strong>UTC reference</strong>
          <strong className="l10n-clock">{utc.wallTime}</strong>
          <span>{utc.display}</span>
        </div>
        <div className="l10n-value">
          <strong>{zone}</strong>
          <strong className="l10n-clock">{selected.wallTime}</strong>
          <span lang={locale} dir={textDirection(locale)}>
            {selected.display}
          </span>
        </div>
      </div>
      <p role="status" className="story-insight">
        Selected clock: {selected.wallTime} in {zone}. The stored instant did not change. Compare
        the UTC clock ({utc.wallTime}) with the selected wall time for this instant.
      </p>
      <Reset
        onReset={() => {
          setLocale("en-US");
          setZone("Asia/Kolkata");
          setInstant("winter");
        }}
      />
    </Workshop>
  );
}

const previewLabels = {
  "en-US": {
    title: "Release checklist",
    description: "Review the task before you share the workspace.",
    action: "Save draft",
    badge: "Draft",
  },
  "de-DE": {
    title: "Checkliste für die Veröffentlichung",
    description: "Überprüfe die Aufgabe, bevor du den Arbeitsbereich mit deinem Team teilst.",
    action: "Entwurf speichern",
    badge: "Entwurf",
  },
  "ar-EG": {
    title: "قائمة التحقق للإصدار",
    description: "راجع المهمة قبل مشاركة مساحة العمل مع فريقك.",
    action: "حفظ المسودة",
    badge: "مسودة",
  },
} as const;
export function DirectionLayoutLab() {
  const [locale, setLocale] = useState<keyof typeof previewLabels>("en-US");
  const [width, setWidth] = useState("320");
  const [saved, setSaved] = useState(false);
  const direction = textDirection(locale);
  const labels = previewLabels[locale];
  return (
    <Workshop
      label="Direction and layout lab"
      title="Let the actual browser lay out translated content with logical directions"
      instructions="Switch to German to see text expansion, then Arabic to reverse inline direction. The preview width is capped by its container. The task identifier retains its left-to-right direction; the rest of the handbook remains unchanged."
    >
      <Choices
        label="Preview language"
        choices={[
          ["en-US", "English"],
          ["de-DE", "German"],
          ["ar-EG", "Arabic"],
        ]}
        value={locale}
        onChange={(value) => {
          setLocale(value);
          setSaved(false);
        }}
      />
      <Choices
        label="Requested preview width"
        choices={[
          ["320", "320px"],
          ["600", "600px"],
        ]}
        value={width}
        onChange={setWidth}
      />
      <StoryBeat
        person="asha"
        pose="tap"
        quote="My translated task card should not clip its action or mix up the order of an identifier."
      />
      <div
        className="l10n-preview architecture-provider-node"
        lang={locale}
        dir={direction}
        style={{ width: Number(width), maxWidth: "100%" }}
      >
        <div className="l10n-card-head">
          <strong>{labels.title}</strong>
          <span className="l10n-badge">{labels.badge}</span>
        </div>
        <p>{labels.description}</p>
        <p>
          <bdi dir="ltr">TASK-104 · 2026</bdi>
        </p>
        <div className="story-action-row">
          <button type="button" className={primary} onClick={() => setSaved(true)}>
            {labels.action}
          </button>
        </div>
      </div>
      <p role="status" className="story-insight">
        {locale} · {direction === "rtl" ? "Right-to-left" : "Left-to-right"} ·{" "}
        {saved ? "Draft saved locally." : "Draft not saved."}{" "}
        {direction === "rtl" ? "Logical start is on the right." : "Logical start is on the left."}
      </p>
      <Reset
        onReset={() => {
          setLocale("en-US");
          setWidth("320");
          setSaved(false);
        }}
      />
    </Workshop>
  );
}

export function LocaleSearchLab() {
  const [locale, setLocale] = useState<Locale>("en-US");
  const [sensitivity, setSensitivity] = useState<SearchSensitivity>("base");
  const [query, setQuery] = useState("");
  const id = useId();
  const results = localizedSearch(locale, query, sensitivity);
  return (
    <Workshop
      label="Locale search lab"
      title="Compare complete names using the chosen locale and sort the matching records"
      instructions="With an empty search, compare Swedish and English sort order. Type cafe or café and switch comparison sensitivity. Try ipek in Turkish. This is exact whole-name comparison, not substring search, transliteration or a remote full-text index."
    >
      <Choices
        label="Search and sort locale"
        choices={[
          ["en-US", "English"],
          ["sv-SE", "Swedish"],
          ["tr-TR", "Turkish"],
          ["de-DE", "German"],
        ]}
        value={locale}
        onChange={setLocale}
      />
      <Choices
        label="Match sensitivity"
        choices={[
          ["base", "Base letters"],
          ["variant", "Case and accents"],
        ]}
        value={sensitivity}
        onChange={setSensitivity}
      />
      <label htmlFor={id} className="ds-field">
        Find complete name
        <input
          id={id}
          dir="auto"
          value={query}
          maxLength={60}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <StoryBeat
        person="ravi"
        pose={results.length ? "explain" : "think"}
        quote="The same letters can compare differently in different languages. Search and sort are not identical operations."
      />
      <div className="architecture-provider-node">
        <p role="status">
          {results.length} matching {results.length === 1 ? "name" : "names"}.
        </p>
        {results.length > 0 ? (
          <ol className="l10n-results">
            {results.map((item) => (
              <li key={item.id}>
                <bdi>{item.name}</bdi>
                <code>{item.id}</code>
              </li>
            ))}
          </ol>
        ) : (
          <p>No exact name match. Clear the input or change the comparison settings.</p>
        )}
      </div>
      <Insight title="Canonical normalization + locale comparison">
        <p>
          The same canonically equivalent spelling can have different underlying code points. The
          browser comparator applies language-specific rules after normalization. Sorting uses a
          separate sort comparator and a stable ID tie-breaker.
        </p>
      </Insight>
      <Reset
        onReset={() => {
          setLocale("en-US");
          setSensitivity("base");
          setQuery("");
        }}
      />
    </Workshop>
  );
}

export function LanguageSwitchLab() {
  const [state, setState] = useState(initialSwitch);
  const requestButton = useRef<HTMLButtonElement>(null);
  function start(locale: Locale) {
    setState((current) => (current.pending.length >= 4 ? current : requestSwitch(current, locale)));
  }
  function finish(id: number, ok: boolean) {
    setState((current) => finishSwitch(current, id, ok));
    requestButton.current?.focus();
  }
  return (
    <Workshop
      label="Language switch lab"
      title="Prevent late catalog responses from replacing the latest language choice"
      instructions="Request German, then Arabic before delivering either response. Deliver the second response first, then the first. Try a failed latest response. This manually stepped local model demonstrates request identity and a saved-preference fixture; it does not persist real settings or fetch catalogs."
    >
      <StoryBeat
        person="asha"
        pose={
          state.pending.length ? "wait" : state.notice.startsWith("Could") ? "worried" : "happy"
        }
        quote="The slower German request must not overwrite Arabic after I choose Arabic."
      />
      <div className="l10n-grid">
        <div className="l10n-value">
          <strong>Active interface</strong>
          <code>{state.active}</code>
          <p lang={state.active} dir={textDirection(state.active)}>
            {resolveMessage(state.active, "heading").text}
          </p>
        </div>
        <div className="l10n-value">
          <strong>Saved preference fixture</strong>
          <code>{state.saved}</code>
        </div>
      </div>
      <div className="story-action-row">
        <button
          ref={requestButton}
          type="button"
          className={primary}
          aria-disabled={state.pending.length >= 4}
          onClick={() => start("de-DE")}
        >
          Request German
        </button>
        <button
          type="button"
          className={secondary}
          aria-disabled={state.pending.length >= 4}
          onClick={() => start("ar-EG")}
        >
          Request Arabic
        </button>
      </div>
      <div className="architecture-provider-node">
        <strong>Pending requests · {state.pending.length}</strong>
        {state.pending.length === 0 ? (
          <p>No pending requests.</p>
        ) : (
          state.pending.map((request) => (
            <div key={request.id} className="l10n-request">
              <p>
                <strong>Request #{request.id}</strong> · {request.locale}
                {request.id === state.latest ? " · Latest" : ""}
              </p>
              <div className="story-action-row">
                <button
                  type="button"
                  className={secondary}
                  onClick={() => finish(request.id, true)}
                >
                  Deliver #{request.id}
                </button>
                <button
                  type="button"
                  className={secondary}
                  onClick={() => finish(request.id, false)}
                >
                  Fail #{request.id}
                </button>
              </div>
            </div>
          ))
        )}
        {state.pending.length >= 4 && (
          <p>Deliver or fail a pending request before adding another.</p>
        )}
      </div>
      <p role="status" className="story-insight">
        {state.notice}
      </p>
      <p>
        Active language: {state.active}.{" "}
        {state.active === state.saved
          ? "The saved preference matches the active interface."
          : "The saved preference differs from the active interface."}{" "}
        Pending requests: {state.pending.length}.
      </p>
      <Reset onReset={() => setState(initialSwitch)} />
    </Workshop>
  );
}

export function LocalizedDeliveryLab() {
  const [locale, setLocale] = useState<Locale>("de-DE");
  const [version, setVersion] = useState<CatalogVersion>("v1");
  const [cache, setCache] = useState<CacheState>({});
  const [notice, setNotice] = useState("No catalog loaded.");
  const key = catalogKey(locale, version);
  const route = localizedRoute(locale);
  function load() {
    const result = readCatalog(cache, locale, version);
    setCache(result.cache);
    setNotice((result.hit ? "Cache hit: " : "Cache miss: ") + result.value + ".");
  }
  return (
    <Workshop
      label="Localized delivery lab"
      title="Keep language routes and versioned catalog caches distinct"
      instructions="Load German v1 twice, change to Arabic v1, then German v2. Observe the cache identity and route. This is a local in-memory model with fictional URLs, not a change to actual routing, search metadata or network caches."
    >
      <Choices label="Route locale" choices={commonLocales} value={locale} onChange={setLocale} />
      <Choices
        label="Catalog version"
        choices={[
          ["v1", "Version 1"],
          ["v2", "Version 2"],
        ]}
        value={version}
        onChange={setVersion}
      />
      <StoryBeat
        person="ravi"
        pose="explain"
        quote="A cache entry for German version one must never be reused as the Arabic catalog."
      />
      <div className="l10n-value">
        <strong>Example localized path</strong>
        <code>{route}</code>
        <span>Canonical: same localized path. Example alternate: {localizedRoute("en-US")}</span>
      </div>
      <div className="l10n-value">
        <strong>Catalog key: locale, namespace, version</strong>
        <code>{key}</code>
        <p>
          {Object.hasOwn(cache, key)
            ? "Matching catalog is cached."
            : "Matching catalog is not cached."}
        </p>
      </div>
      <div className="story-action-row">
        <button type="button" className={primary} onClick={load}>
          Load catalog
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            setCache({});
            setNotice("Cache cleared.");
          }}
        >
          Clear cache
        </button>
      </div>
      <p role="status" className="story-insight">
        {notice} · {Object.keys(cache).length} cached{" "}
        {Object.keys(cache).length === 1 ? "entry" : "entries"}.{" "}
        {Object.hasOwn(cache, key)
          ? "The current locale and version have an exact cached match."
          : "The current locale and version need a catalog load."}
      </p>
      <Reset
        onReset={() => {
          setLocale("de-DE");
          setVersion("v1");
          setCache({});
          setNotice("No catalog loaded.");
        }}
      />
    </Workshop>
  );
}
