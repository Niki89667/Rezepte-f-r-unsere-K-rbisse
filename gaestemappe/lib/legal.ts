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
  /** Nur bei eingetragener GbR (eGbR), GmbH, UG: z. B. "Amtsgericht Musterstadt, GsR 123". Sonst leer. */
  register: "",
  /** Nur bei journalistisch-redaktionellen Inhalten (z. B. Blog) nötig, sonst leer lassen. */
  contentResponsible: "",
  /** Wo die App läuft, z. B. "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA". */
  hosting: "[HOSTING-ANBIETER MIT ANSCHRIFT]",
  /** Übermittlung des Hosting-Anbieters in ein Drittland, z. B. "USA; Grundlage: EU-US Data Privacy Framework". Leer bei Hosting nur in der EU. */
  hostingTransfer: "",
  /** Region des Supabase-Projekts, z. B. "Frankfurt (EU)". */
  databaseRegion: "[SUPABASE-REGION, z. B. Frankfurt (EU)]",
  /** Datenschutz-Aufsichtsbehörde eures Bundeslandes. */
  authority: "[DATENSCHUTZ-AUFSICHTSBEHÖRDE EURES BUNDESLANDES]",
  /** Wer verschickt E-Mails (Anmeldelinks, Bestätigungen)? Name und Anschrift, z. B. Resend. */
  mailProvider: "[E-MAIL-DIENST MIT ANSCHRIFT, z. B. Resend / Supabase]",
  /** Preis, wie er Kunden angezeigt wird. */
  price: "[PREIS] € pro Wohnung und Monat inkl. MwSt.",
  /** Stand der Rechtstexte. */
  updated: "17.12.2026",
} as const;

/** true, solange noch Platzhalter drinstehen. Dann zeigen die Seiten einen Warnhinweis. */
export const LEGAL_INCOMPLETE = Object.values(LEGAL).some((v) => v.includes("["));

/** Firmenname muss genau dem Namen im Paddle-Konto entsprechen (Prüfung durch Paddle). */
