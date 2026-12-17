import { describe, expect, it } from "vitest";
import { pickLang, UI } from "./ui-text";
import { LANG_NAMES } from "./guide";

describe("pickLang", () => {
  const avail = ["de", "en", "nl"] as const;
  it("nimmt die ausdrücklich gewählte Sprache", () => expect(pickLang([...avail], "nl", "en-GB")).toBe("nl"));
  it("ignoriert nicht angebotene Sprachen", () => expect(pickLang([...avail], "fr", null)).toBe("de"));
  it("folgt der Handysprache nach Gewichtung", () => expect(pickLang([...avail], undefined, "fr-FR,nl;q=0.8,en;q=0.9")).toBe("en"));
  it("fällt auf Deutsch zurück", () => expect(pickLang([...avail], undefined, "ja-JP")).toBe("de"));
});

describe("UI-Texte", () => {
  it("gibt es für jede Sprache mit allen Schlüsseln", () => {
    const keys = Object.keys(UI.de).sort();
    for (const lang of Object.keys(LANG_NAMES) as (keyof typeof UI)[]) expect(Object.keys(UI[lang]).sort()).toEqual(keys);
  });
});
