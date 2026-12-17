import { describe, expect, it, vi } from "vitest";
import {
  collectTexts,
  defaultGuide,
  localizeGuide,
  normalizeGuide,
  normalizeStore,
  pendingPaths,
  setManualTranslation,
  translationStatus,
  type Guide,
} from "./guide";
import { deeplTranslator, libreTranslator, translateGuide, translatorFromEnv, type Translator } from "./translate";

function sample(): Guide {
  const g = normalizeGuide(defaultGuide());
  g.wifi.ssid = "Moewenblick-Gast";
  g.wifi.password = "Ostsee-Sonne-24";
  g.trash.location = "Am Hof links neben dem Schuppen";
  g.tips.push({ id: "tip1", category: "food", name: "Fischbude", distance: "400 m", text: "Fischbrötchen vom Kutter." });
  return g;
}

/** Ein Übersetzer, der nur ein Präfix voranstellt und zählt, was er bekommt. */
function fakeTranslator() {
  const calls: string[][] = [];
  const t: Translator = {
    translate: async (texts, target) => {
      calls.push(texts);
      return texts.map((x) => `[${target}] ${x}`);
    },
  };
  return { t, calls };
}

describe("normalizeGuide", () => {
  it("macht aus beliebigem Unsinn eine gültige Mappe", () => {
    const g = normalizeGuide({ rules: "kaputt", trash: { bins: [{ color: "lila", name: 5 }] }, tips: [{ category: "x" }] });
    expect(g.rules).toEqual([]);
    expect(g.trash.bins[0].color).toBe("grey");
    expect(g.trash.bins[0].name).toBe("");
    expect(g.tips[0].category).toBe("other");
    expect(g.welcome.intro).toBe("");
  });

  it("kürzt zu lange Texte und zu lange Listen", () => {
    const g = normalizeGuide({ welcome: { phone: "1".repeat(500) }, rules: Array.from({ length: 80 }, () => ({})) });
    expect(g.welcome.phone.length).toBe(50);
    expect(g.rules.length).toBe(50);
  });

  it("vergibt neue IDs, wenn sie doppelt oder ungültig sind", () => {
    const g = normalizeGuide({ rules: [{ id: "a" }, { id: "a" }, { id: "<script>" }] });
    const ids = g.rules.map((r) => r.id);
    expect(new Set(ids).size).toBe(3);
    expect(ids[0]).toBe("a");
    expect(ids[2]).toMatch(/^[a-z0-9]+$/);
  });
});

describe("collectTexts", () => {
  it("nimmt WLAN-Daten, Ortsnamen und leere Felder nicht mit", () => {
    const texts = collectTexts(sample());
    const values = Object.values(texts);
    expect(values).not.toContain("Moewenblick-Gast");
    expect(values).not.toContain("Ostsee-Sonne-24");
    expect(values).not.toContain("Fischbude");
    expect(values).toContain("Fischbrötchen vom Kutter.");
    expect(texts["trash.location"]).toBe("Am Hof links neben dem Schuppen");
    expect("welcome.hours" in texts).toBe(false);
  });
});

describe("translateGuide", () => {
  it("übersetzt alles beim ersten Mal und zeigt es den Gästen", async () => {
    const g = sample();
    const { t } = fakeTranslator();
    const { store, translated } = await translateGuide(g, {}, ["en"], t);
    expect(translated).toBe(Object.keys(collectTexts(g)).length);
    const en = localizeGuide(g, store, "en");
    expect(en.trash.location).toBe("[en] Am Hof links neben dem Schuppen");
    expect(en.wifi.password).toBe("Ostsee-Sonne-24");
    expect(en.tips[0].name).toBe("Fischbude");
    expect(translationStatus(g, store, "en").pending).toBe(0);
  });

  it("übersetzt beim zweiten Mal nur den geänderten Text", async () => {
    const g = sample();
    const { t, calls } = fakeTranslator();
    const first = await translateGuide(g, {}, ["en"], t);
    g.trash.location = "Hinter dem Haus";
    expect(pendingPaths(g, first.store, "en")).toEqual(["trash.location"]);
    const second = await translateGuide(g, first.store, ["en"], t);
    expect(second.translated).toBe(1);
    expect(calls[1]).toEqual(["Hinter dem Haus"]);
  });

  it("zeigt veraltete Übersetzungen nicht, sondern den deutschen Text", async () => {
    const g = sample();
    const { store } = await translateGuide(g, {}, ["en"], fakeTranslator().t);
    g.trash.location = "Hinter dem Haus";
    expect(localizeGuide(g, store, "en").trash.location).toBe("Hinter dem Haus");
  });

  it("behält Übersetzungen beim Umsortieren", async () => {
    const g = sample();
    const { t, calls } = fakeTranslator();
    const first = await translateGuide(g, {}, ["en"], t);
    g.rules.reverse();
    const second = await translateGuide(g, first.store, ["en"], t);
    expect(second.translated).toBe(0);
    expect(calls.length).toBe(1);
  });

  it("behält Korrekturen von Hand, bis sich der deutsche Text ändert", async () => {
    const g = sample();
    const { t } = fakeTranslator();
    let { store } = await translateGuide(g, {}, ["en"], t);
    store = setManualTranslation(g, store, "en", "trash.location", "In the yard, left of the shed");
    ({ store } = await translateGuide(g, store, ["en"], t));
    expect(localizeGuide(g, store, "en").trash.location).toBe("In the yard, left of the shed");

    g.trash.location = "Hinter dem Haus";
    ({ store } = await translateGuide(g, store, ["en"], t));
    expect(localizeGuide(g, store, "en").trash.location).toBe("[en] Hinter dem Haus");
    expect(store.en?.["trash.location"]?.manual).toBeUndefined();
  });

  it("räumt Übersetzungen gelöschter Einträge und abgewählter Sprachen weg", async () => {
    const g = sample();
    const { t } = fakeTranslator();
    const first = await translateGuide(g, {}, ["en", "nl"], t);
    const removed = g.rules.pop()!;
    const second = await translateGuide(g, first.store, ["en"], t);
    expect(second.store.nl).toBeUndefined();
    expect(Object.keys(second.store.en!).some((p) => p.includes(removed.id))).toBe(false);
  });
});

describe("normalizeStore", () => {
  it("wirft unbekannte Sprachen und kaputte Einträge weg", () => {
    const s = normalizeStore({ en: { a: { src: "x", text: "y", manual: true }, b: { src: 1 } }, xx: { a: { src: "x", text: "y" } } });
    expect(s).toEqual({ en: { a: { src: "x", text: "y", manual: true } } });
  });
});

describe("Anbieter", () => {
  it("DeepL: richtiger Server, Kopfzeile und Zielsprache", async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ translations: [{ text: "Hello" }] }))) as unknown as typeof fetch;
    const out = await deeplTranslator("abc:fx", fetchFn).translate(["Hallo"], "en");
    expect(out).toEqual(["Hello"]);
    const [url, init] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api-free.deepl.com/v2/translate");
    expect((init.headers as Record<string, string>).Authorization).toBe("DeepL-Auth-Key abc:fx");
    expect(JSON.parse(init.body as string).target_lang).toBe("EN-GB");
  });

  it("LibreTranslate: schickt die Texte als Liste", async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ translatedText: ["Hallo", "Doei"] }))) as unknown as typeof fetch;
    const out = await libreTranslator("http://lt.local/", undefined, fetchFn).translate(["Hallo", "Tschüss"], "nl");
    expect(out).toEqual(["Hallo", "Doei"]);
    const [url] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [string];
    expect(url).toBe("http://lt.local/translate");
  });

  it("meldet Fehler des Dienstes", async () => {
    const fetchFn = (async () => new Response("nope", { status: 456 })) as unknown as typeof fetch;
    await expect(deeplTranslator("k", fetchFn).translate(["a"], "en")).rejects.toThrow("456");
  });

  it("wählt den Anbieter nach den Umgebungsvariablen", () => {
    expect(translatorFromEnv({})).toBeNull();
    expect(translatorFromEnv({ LIBRETRANSLATE_URL: "http://x" })).not.toBeNull();
    expect(translatorFromEnv({ DEEPL_API_KEY: "k" })).not.toBeNull();
  });
});
