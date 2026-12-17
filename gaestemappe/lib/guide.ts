// Das Datenmodell einer Gästemappe und die Hilfsfunktionen dazu.
// Alles hier ist reine Logik ohne Datenbank, damit es sich leicht testen lässt.

export const SOURCE_LANG = "de" as const;

export const TARGET_LANGS = ["en", "nl", "da", "fr", "pl"] as const;
export type TargetLang = (typeof TARGET_LANGS)[number];
export type Lang = typeof SOURCE_LANG | TargetLang;

export const LANG_NAMES: Record<Lang, string> = {
  de: "Deutsch",
  en: "Englisch",
  nl: "Niederländisch",
  da: "Dänisch",
  fr: "Französisch",
  pl: "Polnisch",
};

export const TIP_CATEGORIES = ["food", "beach", "shopping", "rain", "activity", "other"] as const;
export type TipCategory = (typeof TIP_CATEGORIES)[number];

export const BIN_COLORS = {
  yellow: "#ffd400",
  blue: "#2563eb",
  brown: "#8b5a2b",
  grey: "#4b5563",
  green: "#16a34a",
  black: "#111827",
  white: "#f3f4f6",
} as const;
export type BinColor = keyof typeof BIN_COLORS;

export type TextItem = { id: string; title: string; text: string };
export type Bin = { id: string; color: BinColor; name: string; what: string; pickup: string };
export type Tip = { id: string; category: TipCategory; name: string; distance: string; text: string };
export type CheckItem = { id: string; text: string };

export type Guide = {
  welcome: { intro: string; hostName: string; phone: string; hours: string };
  wifi: { ssid: string; password: string; notes: TextItem[] };
  rules: TextItem[];
  trash: { location: string; bins: Bin[]; note: string };
  tips: Tip[];
  checkout: { time: string; intro: string; checklist: CheckItem[] };
};

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Vorlage für eine neue Wohnung, mit den üblichen deutschen Tonnen. */
export function defaultGuide(): Guide {
  return {
    welcome: {
      intro: "Schön, dass ihr da seid! Hier findet ihr alles für euren Aufenthalt.",
      hostName: "",
      phone: "",
      hours: "",
    },
    wifi: { ssid: "", password: "", notes: [] },
    rules: [
      { id: newId(), title: "Ruhezeiten", text: "Von 22 bis 7 Uhr bitte leise sein." },
      { id: newId(), title: "Nichtraucher", text: "Bitte nur draußen rauchen." },
    ],
    trash: {
      location: "",
      bins: [
        { id: newId(), color: "yellow", name: "Gelbe Tonne", what: "Plastik, Dosen, Tetrapaks, Alufolie", pickup: "" },
        { id: newId(), color: "blue", name: "Blaue Tonne", what: "Papier, Karton, Zeitungen", pickup: "" },
        { id: newId(), color: "brown", name: "Biotonne", what: "Essensreste, Kaffeesatz, Obst- und Gemüseschalen", pickup: "" },
        { id: newId(), color: "grey", name: "Restmüll", what: "Alles andere, z. B. Windeln und Staubsaugerbeutel", pickup: "" },
      ],
      note: "",
    },
    tips: [],
    checkout: {
      time: "10:00",
      intro: "Bitte hakt vor der Abreise ab, was erledigt ist:",
      checklist: [
        { id: newId(), text: "Geschirr in die Spülmaschine" },
        { id: newId(), text: "Müll in die Tonnen" },
        { id: newId(), text: "Fenster schließen" },
        { id: newId(), text: "Schlüssel abgeben" },
      ],
    },
  };
}

// ---------- Eingaben prüfen ----------
// Alles, was aus dem Browser kommt, wird hier in die erwartete Form gebracht.

const MAX_SHORT = 200;
const MAX_LONG = 2000;
const MAX_ITEMS = 50;

function str(v: unknown, max = MAX_SHORT): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}
function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}
function list<T>(v: unknown, map: (x: Record<string, unknown>) => T): T[] {
  return Array.isArray(v) ? v.slice(0, MAX_ITEMS).map((x) => map(obj(x))) : [];
}
function id(v: unknown): string {
  return typeof v === "string" && /^[a-z0-9]{1,20}$/i.test(v) ? v : newId();
}
function oneOf<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

export function normalizeGuide(input: unknown): Guide {
  const g = obj(input);
  const w = obj(g.welcome);
  const wifi = obj(g.wifi);
  const t = obj(g.trash);
  const c = obj(g.checkout);
  const textItem = (x: Record<string, unknown>): TextItem => ({ id: id(x.id), title: str(x.title), text: str(x.text, MAX_LONG) });
  const guide: Guide = {
    welcome: { intro: str(w.intro, MAX_LONG), hostName: str(w.hostName), phone: str(w.phone, 50), hours: str(w.hours) },
    wifi: { ssid: str(wifi.ssid, 100), password: str(wifi.password, 100), notes: list(wifi.notes, textItem) },
    rules: list(g.rules, textItem),
    trash: {
      location: str(t.location),
      note: str(t.note, MAX_LONG),
      bins: list(t.bins, (x) => ({
        id: id(x.id),
        color: oneOf(x.color, Object.keys(BIN_COLORS) as BinColor[], "grey"),
        name: str(x.name),
        what: str(x.what, MAX_LONG),
        pickup: str(x.pickup),
      })),
    },
    tips: list(g.tips, (x) => ({
      id: id(x.id),
      category: oneOf(x.category, TIP_CATEGORIES, "other"),
      name: str(x.name),
      distance: str(x.distance, 30),
      text: str(x.text, MAX_LONG),
    })),
    checkout: {
      time: str(c.time, 20),
      intro: str(c.intro, MAX_LONG),
      checklist: list(c.checklist, (x) => ({ id: id(x.id), text: str(x.text) })),
    },
  };
  dedupeIds(guide);
  return guide;
}

/** Doppelte IDs würden Übersetzungen vermischen, deshalb bekommen sie neue. */
function dedupeIds(g: Guide) {
  const seen = new Set<string>();
  const fix = (items: { id: string }[]) =>
    items.forEach((it) => {
      while (seen.has(it.id)) it.id = newId();
      seen.add(it.id);
    });
  [g.wifi.notes, g.rules, g.trash.bins, g.tips, g.checkout.checklist].forEach(fix);
}

// ---------- Übersetzbare Texte ----------
// Jeder übersetzbare Text hat einen festen Pfad wie "rules.<id>.text".
// Weil der Pfad die ID enthält, bleibt eine Übersetzung erhalten,
// wenn Einträge umsortiert werden.
// Nicht übersetzt werden: WLAN-Name, Passwort, Telefon, Name der Gastgeber,
// Namen von Orten, Entfernungen, Uhrzeit und Farben.

type Visitor = (path: string, value: string) => string;

/** Läuft über alle übersetzbaren Texte und gibt eine neue Mappe zurück. */
export function mapTexts(guide: Guide, fn: Visitor): Guide {
  const g: Guide = structuredClone(guide);
  g.welcome.intro = fn("welcome.intro", g.welcome.intro);
  g.welcome.hours = fn("welcome.hours", g.welcome.hours);
  for (const n of g.wifi.notes) {
    n.title = fn(`wifi.notes.${n.id}.title`, n.title);
    n.text = fn(`wifi.notes.${n.id}.text`, n.text);
  }
  for (const r of g.rules) {
    r.title = fn(`rules.${r.id}.title`, r.title);
    r.text = fn(`rules.${r.id}.text`, r.text);
  }
  g.trash.location = fn("trash.location", g.trash.location);
  g.trash.note = fn("trash.note", g.trash.note);
  for (const b of g.trash.bins) {
    b.name = fn(`trash.bins.${b.id}.name`, b.name);
    b.what = fn(`trash.bins.${b.id}.what`, b.what);
    b.pickup = fn(`trash.bins.${b.id}.pickup`, b.pickup);
  }
  for (const t of g.tips) t.text = fn(`tips.${t.id}.text`, t.text);
  g.checkout.intro = fn("checkout.intro", g.checkout.intro);
  for (const c of g.checkout.checklist) c.text = fn(`checkout.checklist.${c.id}.text`, c.text);
  return g;
}

/** Alle nicht leeren übersetzbaren Texte als Pfad → Text. */
export function collectTexts(guide: Guide): Record<string, string> {
  const out: Record<string, string> = {};
  mapTexts(guide, (path, value) => {
    if (value.trim()) out[path] = value;
    return value;
  });
  return out;
}

// ---------- Gespeicherte Übersetzungen ----------

/** src = deutscher Text, zu dem die Übersetzung gehört; manual = von Hand korrigiert. */
export type TranslationEntry = { src: string; text: string; manual?: boolean };
export type TranslationStore = Partial<Record<TargetLang, Record<string, TranslationEntry>>>;

export function normalizeStore(input: unknown): TranslationStore {
  const out: TranslationStore = {};
  const s = obj(input);
  for (const lang of TARGET_LANGS) {
    const entries = obj(s[lang]);
    const clean: Record<string, TranslationEntry> = {};
    for (const [path, e] of Object.entries(entries)) {
      const x = obj(e);
      if (typeof x.src === "string" && typeof x.text === "string") {
        clean[path] = { src: x.src.slice(0, MAX_LONG), text: x.text.slice(0, MAX_LONG * 2), ...(x.manual === true ? { manual: true } : {}) };
      }
    }
    if (Object.keys(clean).length) out[lang] = clean;
  }
  return out;
}

/** Pfade, die (neu) übersetzt werden müssen: fehlen oder deutscher Text hat sich geändert. */
export function pendingPaths(guide: Guide, store: TranslationStore, lang: TargetLang): string[] {
  const texts = collectTexts(guide);
  const done = store[lang] ?? {};
  return Object.keys(texts).filter((p) => done[p]?.src !== texts[p]);
}

export function translationStatus(guide: Guide, store: TranslationStore, lang: TargetLang) {
  const total = Object.keys(collectTexts(guide)).length;
  const pending = pendingPaths(guide, store, lang).length;
  return { total, pending };
}

/**
 * Setzt die Übersetzung über die Mappe. Was fehlt oder veraltet ist,
 * bleibt deutsch, damit Gäste nie eine leere Stelle sehen.
 */
export function localizeGuide(guide: Guide, store: TranslationStore, lang: Lang): Guide {
  if (lang === SOURCE_LANG) return guide;
  const done = store[lang] ?? {};
  return mapTexts(guide, (path, value) => {
    const e = done[path];
    return e && e.src === value ? e.text : value;
  });
}

/** Eine Übersetzung von Hand ändern. Sie wird beim nächsten Übersetzen nicht überschrieben. */
export function setManualTranslation(
  guide: Guide,
  store: TranslationStore,
  lang: TargetLang,
  path: string,
  text: string,
): TranslationStore {
  const src = collectTexts(guide)[path];
  if (src === undefined) return store;
  return { ...store, [lang]: { ...(store[lang] ?? {}), [path]: { src, text, manual: true } } };
}
