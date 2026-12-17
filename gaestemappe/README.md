# Gästemappe

Die digitale Gästemappe für Ferienwohnungen. Gäste scannen einen QR-Code und sehen
WLAN, Hausregeln, Mülltrennung, Tipps und die Abreise-Checkliste, automatisch in ihrer Sprache.

## Was drin ist

- **Gästeansicht** (`/g/<code>`): fürs Handy gemacht, ohne Anmeldung. Die Sprache folgt dem Handy (Deutsch, Englisch, Niederländisch, Dänisch, Französisch, Polnisch) und lässt sich oben umschalten.
- **Gastgeber-Bereich** (`/dashboard`): Anmeldung per E-Mail-Link, mehrere Wohnungen, alle Bereiche bearbeiten, Müll-Tonnen mit Farbe und Abholtag, QR-Code zum Drucken.
- **Automatische Übersetzung**: Es wird nur übersetzt, was neu ist oder sich geändert hat. Korrekturen von Hand bleiben, bis der deutsche Text geändert wird. WLAN-Daten, Telefon, Ortsnamen und Uhrzeiten werden nie übersetzt.

## Technik (alles Open Source mit freier Lizenz)

| Baustein | Lizenz |
|---|---|
| Next.js 16, React 19 | MIT |
| Supabase (Postgres, Anmeldung) | Apache 2.0 / MIT |
| qrcode | MIT |
| Übersetzung: DeepL-API oder LibreTranslate | DeepL: kommerzieller Dienst. LibreTranslate: AGPL, wird als eigener Dienst über die Schnittstelle genutzt, unser Code bleibt davon unberührt |

## Starten

1. Kostenloses Projekt auf [supabase.com](https://supabase.com) anlegen.
2. Datenbank einrichten: im Supabase-Dashboard unter *SQL Editor* den Inhalt von
   `supabase/migrations/20261217000000_init.sql` ausführen (oder `npx supabase db push`).
3. Unter *Authentication > URL Configuration* die eigene Adresse eintragen und
   `https://DEINE-ADRESSE/auth/callback` als Redirect-URL erlauben.
4. `.env.example` nach `.env.local` kopieren und ausfüllen.
5. `npm install` und `npm run dev`, dann http://localhost:3000 öffnen.

Für den Betrieb eignet sich z. B. Vercel oder ein eigener Server mit `npm run build && npm start`.

### Lokal komplett ohne Cloud

Mit Docker: `npx supabase start` startet Datenbank, Anmeldung und ein Test-Postfach
(E-Mails unter http://127.0.0.1:54324). Die Schlüssel, die der Befehl ausgibt, in `.env.local` eintragen.

## Rechtstexte (Impressum, Datenschutz, AGB)

Alle Angaben stehen an **einer** Stelle: `lib/legal.ts`. Dort alles in `[ECKIGEN KLAMMERN]` ersetzen.
Solange Platzhalter drinstehen, zeigen die Seiten einen roten Hinweis.

- `/impressum`, `/datenschutz`, `/agb`, `/erstattung` (Widerruf & Erstattung, für die Paddle-Prüfung),
  `/avv` (Auftragsverarbeitung nach Art. 28 DSGVO), `/kuendigen` (Kündigungsbutton nach § 312k BGB, ohne Anmeldung)
  und `/melden` (Meldeformular nach Art. 16 DSA).
- Links dazu stehen unten auf jeder Seite, in der Gästeansicht auf der Startseite.
- Bei der Anmeldung müssen AGB, AVV und Datenschutz per Häkchen bestätigt werden.
- Gastgeber können ihr Konto unter `/dashboard/konto` selbst löschen (erst nach Kündigung des Abos).
- **Die Texte sind Vorlagen, keine Rechtsberatung.** Vor dem Start von einer Anwältin, der IHK oder einem
  Generator wie eRecht24 prüfen lassen, besonders AGB und Datenschutz.

### E-Mails (Resend)

Kündigungen und Meldungen werden per E-Mail bestätigt, an die Kundin und an `OPERATOR_EMAIL`.
Dafür `RESEND_API_KEY`, `MAIL_FROM` (Absender auf eurer bei Resend bestätigten Domain) und `OPERATOR_EMAIL` setzen.

- Wer angemeldet ist und mit derselben E-Mail kündigt, wird sofort bei Paddle zum Periodenende gekündigt;
  die Bestätigung nennt das Enddatum.
- Andere Kündigungen landen in `cancellation_requests`. Ihr kündigt dann von Hand in Paddle und schickt
  das Enddatum per E-Mail nach (das verspricht die Bestätigungsmail).
- Meldungen landen in `content_reports`. Entscheidung von Hand treffen, Gastgeber und Meldende informieren.

## Bezahlung (Paddle: PayPal, Karte, Apple Pay, Google Pay)

Paddle verkauft das Abo als Wiederverkäufer ("Merchant of Record") und kümmert sich um Mehrwertsteuer,
Rechnungen und Widerruf. Ihr bekommt monatlich eine Auszahlung.

- Eine Wohnung ist kostenlos (`FREE_UNITS` in `lib/billing.ts`). Das Abo zählt **Wohnungen insgesamt**.
- Ohne passendes Abo sind die Gästeseiten der neuesten Wohnungen deaktiviert (nicht gelöscht).
- Gastgeber buchen, ändern die Anzahl und kündigen unter `/dashboard/abo`.

Einrichten:
1. Konto auf [paddle.com](https://www.paddle.com) anlegen, erst in der **Sandbox** testen.
2. *Catalog › Products*: Produkt „Gästemappe“ mit einem **monatlichen Preis pro Wohnung** anlegen.
3. *Checkout › Checkout settings*: **PayPal** und weitere Zahlungsarten einschalten, eure Adresse als freigegebene Domain eintragen.
4. *Developer Tools › Authentication*: Client-Token und API-Schlüssel erstellen.
5. *Developer Tools › Notifications*: Ziel `https://EURE-ADRESSE/api/paddle/webhook` mit den Ereignissen
   `subscription.*` anlegen und das Geheimnis kopieren.
6. Alles in `.env.local` eintragen (siehe `.env.example`), dazu `SUPABASE_SERVICE_ROLE_KEY`.
7. Vor dem Live-Gang: Paddle prüft eure Webseite. Dafür müssen Preis, AGB, Datenschutz und Impressum sichtbar sein.

## Sicherheit

- Gastgeber sehen und ändern nur ihre eigenen Wohnungen (Row Level Security in Postgres).
- Gäste können die Tabelle nicht lesen. Sie bekommen über `get_guide` genau eine Mappe, und nur mit dem
  16-stelligen Zufallscode aus dem QR-Code. So lassen sich keine WLAN-Passwörter fremder Wohnungen abgreifen.
- Alle Eingaben aus dem Editor werden auf dem Server geprüft und gekürzt (`normalizeGuide`).
- Nachrichten von Paddle werden per Signatur geprüft. Gefälschte oder alte Nachrichten werden abgelehnt.
- Abos und Kündigungen kann nur der Server schreiben. Gastgeber sehen nur ihr eigenes Abo.

## Tests

```
npm test          # Logik: Übersetzung, Eingaben, Spracherkennung, Paddle-Signatur, Abo-Grenzen
npm run typecheck
```

## Wie es weitergeht

- Der Preis ist noch offen: in `lib/legal.ts` eintragen und in Paddle anlegen.
- Mögliche nächste Schritte: Fotos je Bereich, Anfahrt mit Karte, Aufrufzahlen für Gastgeber, eigenes Logo auf dem Aushang.
