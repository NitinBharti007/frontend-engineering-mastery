/** Original TaskSpace fixtures; these never change the handbook's own language. */
export const locales = ["en-US", "en-IN", "hi-IN", "de-DE", "ar-EG", "sv-SE", "tr-TR"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en-US";
export const localeLabels: Record<Locale, string> = {
  "en-US": "English (US)",
  "en-IN": "English (India)",
  "hi-IN": "Hindi (India)",
  "de-DE": "German (Germany)",
  "ar-EG": "Arabic (Egypt)",
  "sv-SE": "Swedish (Sweden)",
  "tr-TR": "Turkish (Türkiye)",
};
const defaultByLanguage: Record<string, Locale> = {
  en: "en-US",
  hi: "hi-IN",
  de: "de-DE",
  ar: "ar-EG",
  sv: "sv-SE",
  tr: "tr-TR",
};
export function supportedLocale(tag: string): Locale | undefined {
  try {
    const canonical = Intl.getCanonicalLocales(tag.trim())[0];
    if (!canonical) return undefined;
    const locale = new Intl.Locale(canonical);
    const exact = locales.find((item) => item === locale.baseName);
    if (exact) return exact;
    // Explicit product policy: unsupported regions fall back to a configured language default.
    return defaultByLanguage[locale.language];
  } catch {
    return undefined;
  }
}
export type LocaleSource = "url" | "saved" | "browser" | "default";
export function negotiateLocale(route: string, saved: string, browser: readonly string[]) {
  for (const [source, candidates] of [
    ["url", [route]],
    ["saved", [saved]],
    ["browser", browser],
  ] as const) {
    for (const tag of candidates) {
      const locale = supportedLocale(tag);
      if (locale) return { locale, source: source as LocaleSource, requested: tag };
    }
  }
  return { locale: defaultLocale, source: "default" as LocaleSource, requested: "" };
}

export const messageIds = ["heading", "save", "share", "greeting"] as const;
export type MessageId = (typeof messageIds)[number];
const english: Record<MessageId, string> = {
  heading: "Workspace tasks",
  save: "Save draft",
  share: "Share workspace",
  greeting: "Welcome, {name}!",
};
const catalogs: Partial<Record<Locale, Partial<Record<MessageId, string>>>> = {
  "en-US": english,
  "en-IN": { ...english },
  "hi-IN": { heading: "कार्य सूची", save: "मसौदा सहेजें", greeting: "स्वागत है, {name}!" },
  "de-DE": {
    heading: "Aufgaben im Arbeitsbereich",
    save: "Entwurf speichern",
    share: "Arbeitsbereich teilen",
    greeting: "Willkommen, {name}!",
  },
  "ar-EG": { heading: "مهام مساحة العمل", save: "حفظ المسودة", greeting: "مرحبًا، {name}!" },
};
export function resolveMessage(locale: Locale, id: MessageId, name = "Asha") {
  const translated = catalogs[locale]?.[id];
  const resolvedLocale = translated === undefined ? defaultLocale : locale;
  const template = translated ?? english[id];
  return {
    locale: resolvedLocale,
    template,
    text: template.replaceAll("{name}", () => name),
    fallback: resolvedLocale !== locale,
  };
}
export function textDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "ar-EG" ? "rtl" : "ltr";
}
export type PluralKind = "cardinal" | "ordinal";
const englishTaskForms: Record<Intl.LDMLPluralRule, string> = {
  zero: "tasks",
  one: "task",
  two: "tasks",
  few: "tasks",
  many: "tasks",
  other: "tasks",
};
const arabicTaskForms: Record<Intl.LDMLPluralRule, string> = {
  zero: "لا مهام",
  one: "مهمة واحدة",
  two: "مهمتان",
  few: "{count} مهام",
  many: "{count} مهمة",
  other: "{count} مهمة",
};
export function pluralExample(locale: "en-US" | "ar-EG", count: number, kind: PluralKind) {
  const category = new Intl.PluralRules(locale, { type: kind }).select(count);
  const number = new Intl.NumberFormat(locale).format(count);
  let text: string;
  if (kind === "ordinal") {
    if (locale === "en-US")
      text =
        number + { one: "st", two: "nd", few: "rd", zero: "th", many: "th", other: "th" }[category];
    else text = "الترتيب: " + number;
  } else {
    text =
      locale === "ar-EG"
        ? arabicTaskForms[category].replace("{count}", number)
        : number + " " + englishTaskForms[category];
  }
  return { category, number, text };
}
export type Currency = "USD" | "INR" | "EUR" | "JPY";
export const sampleAmount = 1234567.89;
export function numberExamples(locale: Locale, currency: Currency, amount = sampleAmount) {
  return {
    number: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(amount),
    money: new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount),
    percent: new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(
      0.125,
    ),
    list: new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format([
      "Asha",
      "Ravi",
      "Kabir",
    ]),
  };
}
export const instants = {
  winter: "2026-01-15T15:00:00.000Z",
  summer: "2026-07-15T15:00:00.000Z",
  beforeGap: "2026-03-08T06:59:00.000Z",
  afterGap: "2026-03-08T07:00:00.000Z",
  firstRepeat: "2026-11-01T05:30:00.000Z",
  secondRepeat: "2026-11-01T06:30:00.000Z",
} as const;
export type InstantKey = keyof typeof instants;
export const zones = ["UTC", "Asia/Kolkata", "America/New_York", "Europe/Berlin"] as const;
export type Zone = (typeof zones)[number];
export function dateExample(locale: Locale, zone: Zone, instant: InstantKey) {
  const date = new Date(instants[instant]);
  const format = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  const machine = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return { iso: date.toISOString(), display: format.format(date), wallTime: machine.format(date) };
}
export const taskNames = [
  { id: "a", name: "Åsa" },
  { id: "b", name: "Asha" },
  { id: "c", name: "Zara" },
  { id: "d", name: "Ömer" },
  { id: "e", name: "Işık" },
  { id: "f", name: "İpek" },
  { id: "g", name: "café" },
  { id: "h", name: "Cafe\u0301" },
  { id: "i", name: "Cafe" },
] as const;
export type SearchSensitivity = "base" | "variant";
export function localizedSearch(locale: Locale, query: string, sensitivity: SearchSensitivity) {
  const match = new Intl.Collator(locale, { usage: "search", sensitivity });
  const order = new Intl.Collator(locale, { usage: "sort", sensitivity: "variant" });
  const normalized = query.trim().normalize("NFC");
  return taskNames
    .filter((item) => !normalized || match.compare(item.name.normalize("NFC"), normalized) === 0)
    .slice()
    .sort((a, b) => order.compare(a.name, b.name) || a.id.localeCompare(b.id, "en-US"));
}
export type SwitchRequest = { id: number; locale: Locale };
export type SwitchState = {
  active: Locale;
  saved: Locale;
  latest: number;
  pending: SwitchRequest[];
  notice: string;
};
export const initialSwitch: SwitchState = {
  active: "en-US",
  saved: "en-US",
  latest: 0,
  pending: [],
  notice: "English (US) is active.",
};
export function requestSwitch(state: SwitchState, locale: Locale): SwitchState {
  const id = state.latest + 1;
  return {
    ...state,
    latest: id,
    pending: [...state.pending, { id, locale }],
    notice: "Requested " + locale + " (#" + id + ").",
  };
}
export function finishSwitch(state: SwitchState, id: number, ok: boolean): SwitchState {
  const request = state.pending.find((item) => item.id === id);
  if (!request) return state;
  const pending = state.pending.filter((item) => item.id !== id);
  if (id !== state.latest)
    return { ...state, pending, notice: "Ignored stale response #" + id + "." };
  if (!ok)
    return {
      ...state,
      pending,
      notice: "Could not load " + request.locale + ". Kept " + state.active + ".",
    };
  return {
    ...state,
    pending,
    active: request.locale,
    saved: request.locale,
    notice: "Applied " + request.locale + " (#" + id + ").",
  };
}
export type CatalogVersion = "v1" | "v2";
export function localizedRoute(locale: Locale, slug = "tasks") {
  return "/" + locale + "/" + encodeURIComponent(slug);
}
export function catalogKey(locale: Locale, version: CatalogVersion, namespace = "workspace") {
  return JSON.stringify([locale, namespace, version]);
}
export type CacheState = Record<string, string>;
export function readCatalog(cache: CacheState, locale: Locale, version: CatalogVersion) {
  const key = catalogKey(locale, version);
  if (Object.hasOwn(cache, key)) return { cache, key, hit: true, value: cache[key] };
  const value = locale + " workspace catalog " + version;
  return { cache: { ...cache, [key]: value }, key, hit: false, value };
}
