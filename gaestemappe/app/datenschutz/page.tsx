import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { LEGAL as L } from "@/lib/legal";

export const metadata: Metadata = { title: "Datenschutz · Gästemappe" };

export default function Datenschutz() {
  return (
    <LegalPage title="Datenschutzerklärung">
      <p className="muted">Stand: {L.updated}</p>

      <h2>1. Verantwortlicher</h2>
      <p>
        {L.provider}, {L.street}, {L.city}, {L.country}. E-Mail: {L.email}
      </p>

      <h2>2. Das Wichtigste in Kürze</h2>
      <ul>
        <li>Gäste, die eine Gästemappe öffnen, müssen sich nicht anmelden. Wir setzen dort keine Cookies und kein Tracking ein.</li>
        <li>Gastgeber melden sich mit ihrer E-Mail-Adresse an. Dafür setzen wir ein technisch notwendiges Anmelde-Cookie.</li>
        <li>Wir verkaufen keine Daten und nutzen sie nicht für Werbung.</li>
      </ul>

      <h2>3. Aufruf der Webseite (Server-Protokolle)</h2>
      <p>
        Beim Aufruf jeder Seite verarbeitet unser Hosting-Anbieter technisch notwendige Daten: IP-Adresse, Zeitpunkt, aufgerufene
        Adresse, Browser-Kennung. Das dient dem sicheren Betrieb und der Abwehr von Angriffen (Art. 6 Abs. 1 lit. f DSGVO).
        Hosting-Anbieter: {L.hosting}. Mit ihm besteht ein Vertrag zur Auftragsverarbeitung.
      </p>

      <h2>4. Gästemappe für Gäste</h2>
      <p>
        Beim Öffnen einer Gästemappe werden nur die unter 3. genannten Server-Daten verarbeitet. Welche Punkte der
        Abreise-Checkliste abgehakt sind, wird nicht übertragen und nicht gespeichert. Die Sprache wird aus der Spracheinstellung
        des Browsers gewählt; auch das wird nicht gespeichert. Für die Inhalte einer Gästemappe, etwa Kontaktdaten der Gastgeber,
        ist der jeweilige Gastgeber verantwortlich.
      </p>

      <h2>5. Konto für Gastgeber</h2>
      <p>
        Zur Anmeldung verarbeiten wir eure E-Mail-Adresse und schicken euch einen Anmeldelink. Ein Anmelde-Cookie hält euch
        angemeldet; es ist für den Dienst technisch unbedingt erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Gespeichert werden außerdem
        die Inhalte, die ihr in eure Gästemappen eintragt. Rechtsgrundlage ist die Erfüllung des Vertrags (Art. 6 Abs. 1 lit. b
        DSGVO). Datenbank und Anmeldung betreibt für uns Supabase Inc. in der Region {L.databaseRegion}; mit Supabase besteht ein
        Vertrag zur Auftragsverarbeitung.
      </p>

      <h2>6. Automatische Übersetzung</h2>
      <p>
        Wenn Gastgeber „Übersetzen“ wählen, schicken wir die Texte der Gästemappe zur Übersetzung an DeepL SE, Maarweg 165,
        50825 Köln (Art. 6 Abs. 1 lit. b DSGVO). Wir nutzen den kostenpflichtigen Dienst, bei dem DeepL die Texte nach der
        Übersetzung nicht speichert und nicht zum Training verwendet. Bitte tragt keine Daten von Gästen in die Gästemappe ein.
      </p>

      <h2>7. Bezahlung</h2>
      <p>
        Abos verkauft unser Wiederverkäufer Paddle.com Market Limited, Judd House, 18–29 Mora Street, London EC1V 8BT,
        Vereinigtes Königreich. Paddle wickelt die Zahlung ab (zum Beispiel per PayPal oder Karte), stellt Rechnungen aus und
        verarbeitet dafür eure Zahlungsdaten als eigener Verantwortlicher; es gilt die Datenschutzerklärung von Paddle. Wir
        erhalten von Paddle nur, ob und wie viele Wohnungen gebucht sind, nicht eure Zahlungsdaten. Für das Vereinigte
        Königreich besteht ein Angemessenheitsbeschluss der EU-Kommission.
      </p>

      <h2>8. Kündigungen</h2>
      <p>
        Wenn ihr über „Verträge hier kündigen“ kündigt, speichern wir Name, E-Mail-Adresse, die Angaben zum Vertrag und den
        Zeitpunkt, um die Kündigung zu bearbeiten und nachzuweisen (Art. 6 Abs. 1 lit. b und c DSGVO).
      </p>

      <h2>9. Wie lange wir Daten speichern</h2>
      <p>
        Kontodaten und Gästemappen löschen wir, wenn ihr eine Wohnung oder euer Konto löscht. Daten, die wir aus steuer- oder
        handelsrechtlichen Gründen aufbewahren müssen, speichern wir so lange, wie das Gesetz es verlangt (in der Regel 6 bis 10
        Jahre). Server-Protokolle werden nach kurzer Zeit gelöscht.
      </p>

      <h2>10. Eure Rechte</h2>
      <p>
        Ihr habt das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und
        Widerspruch (Art. 15 bis 21 DSGVO). Schreibt uns dazu an {L.email}. Ihr könnt euch außerdem bei einer
        Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei: {L.authority}.
      </p>
    </LegalPage>
  );
}
