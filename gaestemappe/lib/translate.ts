// Automatische Übersetzung. Zwei Anbieter sind eingebaut:
// - DeepL (API-Schlüssel nötig, kostenloser Tarif: 500.000 Zeichen im Monat)
// - LibreTranslate (Open Source, selbst betreibbar)
// Welcher genutzt wird, steuern die Umgebungsvariablen (siehe .env.example).

import {
  collectTexts,
  pendingPaths,
  SOURCE_LANG,
  type Guide,
  type TargetLang,
  type TranslationEntry,
  type TranslationStore,
} from "./guide";

export interface Translator {
  /** Übersetzt die Texte von Deutsch in die Zielsprache, gleiche Reihenfolge. */
  translate(texts: string[], target: TargetLang): Promise<string[]>;
}

const BATCH = 40;

async function inBatches(texts: string[], fn: (batch: string[]) => Promise<string[]>): Promise<string[]> {
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += BATCH) {
    const batch = texts.slice(i, i + BATCH);
    const res = await fn(batch);
    if (res.length !== batch.length) throw new Error("Übersetzungsdienst hat eine unerwartete Antwort geliefert.");
    out.push(...res);
  }
  return out;
}

const DEEPL_TARGET: Record<TargetLang, string> = { en: "EN-GB", nl: "NL", da: "DA", fr: "FR", pl: "PL" };

export function deeplTranslator(apiKey: string, fetchFn: typeof fetch = fetch): Translator {
  // Schlüssel des kostenlosen Tarifs enden auf ":fx" und nutzen einen eigenen Server.
  const base = apiKey.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
  return {
    translate: (texts, target) =>
      inBatches(texts, async (batch) => {
        const res = await fetchFn(`${base}/v2/translate`, {
          method: "POST",
          headers: { Authorization: `DeepL-Auth-Key ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ text: batch, source_lang: "DE", target_lang: DEEPL_TARGET[target] }),
        });
        if (!res.ok) throw new Error(`DeepL antwortet mit Fehler ${res.status}.`);
        const data = (await res.json()) as { translations?: { text: string }[] };
        return (data.translations ?? []).map((t) => t.text);
      }),
  };
}

export function libreTranslator(url: string, apiKey?: string, fetchFn: typeof fetch = fetch): Translator {
  const endpoint = url.replace(/\/+$/, "") + "/translate";
  return {
    translate: (texts, target) =>
      inBatches(texts, async (batch) => {
        const res = await fetchFn(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: batch, source: SOURCE_LANG, target, format: "text", ...(apiKey ? { api_key: apiKey } : {}) }),
        });
        if (!res.ok) throw new Error(`LibreTranslate antwortet mit Fehler ${res.status}.`);
        const data = (await res.json()) as { translatedText?: string[] | string };
        const t = data.translatedText;
        return Array.isArray(t) ? t : typeof t === "string" ? [t] : [];
      }),
  };
}

/** Wählt den Anbieter nach den Umgebungsvariablen. null = nichts eingerichtet. */
export function translatorFromEnv(env: Record<string, string | undefined> = process.env): Translator | null {
  if (env.DEEPL_API_KEY) return deeplTranslator(env.DEEPL_API_KEY);
  if (env.LIBRETRANSLATE_URL) return libreTranslator(env.LIBRETRANSLATE_URL, env.LIBRETRANSLATE_API_KEY);
  return null;
}

/**
 * Übersetzt nur, was fehlt oder sich geändert hat. Von Hand korrigierte
 * Übersetzungen bleiben, solange der deutsche Text gleich bleibt.
 * Einträge zu gelöschten Texten werden entfernt.
 */
export async function translateGuide(
  guide: Guide,
  store: TranslationStore,
  langs: TargetLang[],
  translator: Translator,
): Promise<{ store: TranslationStore; translated: number }> {
  const texts = collectTexts(guide);
  const next: TranslationStore = {};
  let translated = 0;
  for (const lang of langs) {
    const old = store[lang] ?? {};
    const entries: Record<string, TranslationEntry> = {};
    for (const [path, e] of Object.entries(old)) if (path in texts) entries[path] = e;
    const todo = pendingPaths(guide, store, lang);
    if (todo.length) {
      const result = await translator.translate(todo.map((p) => texts[p]), lang);
      todo.forEach((p, i) => (entries[p] = { src: texts[p], text: result[i] }));
      translated += todo.length;
    }
    next[lang] = entries;
  }
  return { store: next, translated };
}
