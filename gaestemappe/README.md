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

## Sicherheit

- Gastgeber sehen und ändern nur ihre eigenen Wohnungen (Row Level Security in Postgres).
- Gäste können die Tabelle nicht lesen. Sie bekommen über `get_guide` genau eine Mappe, und nur mit dem
  16-stelligen Zufallscode aus dem QR-Code. So lassen sich keine WLAN-Passwörter fremder Wohnungen abgreifen.
- Alle Eingaben aus dem Editor werden auf dem Server geprüft und gekürzt (`normalizeGuide`).

## Tests

```
npm test          # Logik: Übersetzung, Prüfung der Eingaben, Spracherkennung
npm run typecheck
```

## Wie es weitergeht

- Preise und Bezahlung (z. B. Stripe) sind noch offen.
- Mögliche nächste Schritte: Fotos je Bereich, Anfahrt mit Karte, Aufrufzahlen für Gastgeber, eigenes Logo auf dem Aushang.
