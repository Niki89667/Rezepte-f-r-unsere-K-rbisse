import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { LEGAL as L } from "@/lib/legal";

export const metadata: Metadata = { title: "Auftragsverarbeitung · Gästemappe" };

// Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO. Vorlage: vor dem Start prüfen lassen.
export default function Avv() {
  return (
    <LegalPage title="Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO)">
      <p className="muted">Stand: {L.updated}. Bestandteil der AGB, gilt zwischen euch (Verantwortliche) und {L.provider} (Auftragsverarbeiter).</p>

      <h2>1. Gegenstand, Dauer, Art und Zweck</h2>
      <p>
        Wir speichern und zeigen die Inhalte eurer Gästemappen an und übersetzen sie auf Wunsch. Soweit darin personenbezogene
        Daten Dritter stehen, verarbeiten wir sie nur zu diesem Zweck. Der Vertrag gilt, solange ihr {L.product} nutzt.
      </p>
      <h2>2. Daten und Betroffene</h2>
      <p>Kontaktdaten (Name, Telefon, E-Mail) von Personen, die ihr in eure Gästemappen eintragt, etwa Hausmeister, Reinigung oder Notfallkontakte.</p>

      <h2>3. Unsere Pflichten</h2>
      <ul>
        <li>Wir verarbeiten die Daten nur nach euren dokumentierten Weisungen; die Weisung ergibt sich aus euren Eingaben im Gastgeber-Bereich.</li>
        <li>Wer bei uns Zugriff hat, ist zur Vertraulichkeit verpflichtet.</li>
        <li>Wir treffen die technischen und organisatorischen Maßnahmen nach Art. 32 DSGVO (Abschnitt 5).</li>
        <li>Wir unterstützen euch bei Anfragen Betroffener und bei euren Pflichten aus Art. 32 bis 36 DSGVO.</li>
        <li>Verletzungen des Schutzes personenbezogener Daten melden wir euch unverzüglich.</li>
        <li>Nach Vertragsende löschen wir die Daten, sobald ihr Wohnung oder Konto löscht, spätestens 30 Tage nach Vertragsende.</li>
        <li>Wir stellen euch alle Informationen zum Nachweis dieser Pflichten zur Verfügung und ermöglichen Überprüfungen.</li>
        <li>Halten wir eine Weisung für rechtswidrig, sagen wir euch das.</li>
      </ul>

      <h2>4. Unterauftragsverarbeiter</h2>
      <p>Ihr stimmt dem Einsatz dieser Unterauftragsverarbeiter zu. Über neue informieren wir euch vorher; ihr könnt widersprechen.</p>
      <ul>
        <li>Supabase Inc. (Datenbank, Anmeldung), Region {L.databaseRegion}, Standardvertragsklauseln</li>
        <li>{L.hosting} (Hosting){L.hostingTransfer ? `, ${L.hostingTransfer}` : ""}</li>
        <li>DeepL SE, Köln (Übersetzung)</li>
        <li>{L.mailProvider} (E-Mail-Versand)</li>
      </ul>

      <h2>5. Technische und organisatorische Maßnahmen</h2>
      <ul>
        <li>Verschlüsselte Übertragung (HTTPS) und verschlüsselte Speicherung beim Datenbank-Anbieter</li>
        <li>Zugriff nur für angemeldete Gastgeber auf ihre eigenen Daten (Row Level Security in der Datenbank)</li>
        <li>Gästeseiten nur über einen nicht erratbaren Zufallscode erreichbar, keine Auflistung</li>
        <li>Anmeldung ohne Passwort per E-Mail-Link; Verwaltungszugänge nur für den Anbieter, mit Zwei-Faktor-Anmeldung</li>
        <li>Regelmäßige Sicherungen durch den Datenbank-Anbieter</li>
      </ul>

      <h2>6. Verantwortung</h2>
      <p>
        Ihr seid dafür verantwortlich, dass ihr die Daten eintragen dürft und die Betroffenen informiert sind. Im Übrigen gelten
        die AGB.
      </p>
    </LegalPage>
  );
}
