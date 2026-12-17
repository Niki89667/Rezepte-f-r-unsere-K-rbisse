// ⚠️ HIER EURE DATEN EINTRAGEN. Alles in [ECKIGEN KLAMMERN] ersetzen.
// Impressum, Datenschutz, AGB und Kündigungsseite lesen ihre Angaben von hier.
// Die Texte sind Vorlagen: Vor dem Start bitte rechtlich prüfen lassen.

export const LEGAL = {
  /** Name des Angebots, wie er auf der Seite erscheint. */
  product: "Gästemappe",
  /** Anbieter: Firma oder eure Namen, z. B. "Max Muster und Erika Muster GbR". */
  provider: "[NAME / FIRMA]",
  /** Vertretungsberechtigte Personen (bei GbR: alle Gesellschafter). */
  representatives: "[VOR- UND NACHNAME(N)]",
  street: "[STRASSE UND HAUSNUMMER]",
  city: "[PLZ ORT]",
  country: "Deutschland",
  email: "[E-MAIL-ADRESSE]",
  phone: "[TELEFONNUMMER]",
  /** Umsatzsteuer-ID, falls vorhanden. Leer lassen, wenn keine. */
  vatId: "",
  /** Verantwortlich für Inhalte nach § 18 Abs. 2 MStV (Name und Anschrift). */
  contentResponsible: "[VOR- UND NACHNAME, ANSCHRIFT WIE OBEN]",
  /** Wo die App läuft, z. B. "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA". */
  hosting: "[HOSTING-ANBIETER MIT ANSCHRIFT]",
  /** Region des Supabase-Projekts, z. B. "Frankfurt (EU)". */
  databaseRegion: "[SUPABASE-REGION, z. B. Frankfurt (EU)]",
  /** Datenschutz-Aufsichtsbehörde eures Bundeslandes. */
  authority: "[DATENSCHUTZ-AUFSICHTSBEHÖRDE EURES BUNDESLANDES]",
  /** Preis, wie er Kunden angezeigt wird. */
  price: "[PREIS] € pro Wohnung und Monat inkl. MwSt.",
  /** Stand der Rechtstexte. */
  updated: "17.12.2026",
} as const;

/** true, solange noch Platzhalter drinstehen. Dann zeigen die Seiten einen Warnhinweis. */
export const LEGAL_INCOMPLETE = Object.values(LEGAL).some((v) => v.includes("["));
