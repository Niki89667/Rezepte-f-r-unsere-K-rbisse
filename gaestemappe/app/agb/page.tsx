import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { FREE_UNITS } from "@/lib/billing";
import { LEGAL as L } from "@/lib/legal";

export const metadata: Metadata = { title: "AGB · Gästemappe" };

export default function Agb() {
  return (
    <LegalPage title="Allgemeine Geschäftsbedingungen">
      <p className="muted">Stand: {L.updated}</p>

      <h2>§ 1 Geltung und Anbieter</h2>
      <p>
        Diese Bedingungen gelten für die Nutzung von {L.product} durch Gastgeber. Anbieter ist {L.provider}, {L.street},{" "}
        {L.city}. Abweichende Bedingungen von Kunden gelten nicht.
      </p>

      <h2>§ 2 Leistung</h2>
      <p>
        {L.product} ermöglicht Gastgebern, eine digitale Gästemappe für ihre Ferienunterkunft zu erstellen, automatisch
        übersetzen zu lassen und Gästen per Link oder QR-Code bereitzustellen. Wir bemühen uns um eine hohe Verfügbarkeit,
        schulden aber keine ununterbrochene Erreichbarkeit. Wartungsarbeiten kündigen wir nach Möglichkeit vorher an.
        Automatische Übersetzungen können Fehler enthalten; Gastgeber können sie jederzeit korrigieren.
      </p>

      <h2>§ 3 Konto</h2>
      <p>
        Für die Nutzung ist ein Konto nötig. Die Angaben müssen zutreffen. Ihr seid verantwortlich dafür, dass niemand
        Unbefugtes Zugriff auf eure E-Mail-Adresse und damit auf euer Konto erhält.
      </p>

      <h2>§ 4 Preise und Bezahlung</h2>
      <p>
        {FREE_UNITS === 1 ? "Eine Wohnung" : `${FREE_UNITS} Wohnungen`} kann kostenlos genutzt werden. Für weitere Wohnungen ist
        ein kostenpflichtiges Abo nötig: {L.price} Der Preis vor dem Kauf wird im Bestellvorgang angezeigt.
      </p>
      <p>
        Bestellung und Bezahlung erfolgen über unseren Wiederverkäufer Paddle.com Market Limited („Paddle“). Paddle ist
        Verkäufer des Abos und übernimmt den Kundenservice für Bestellungen und Zahlungen. Für den Kauf gelten zusätzlich die
        Käuferbedingungen von Paddle, einschließlich der dort beschriebenen Widerrufsrechte für Verbraucher. Bezahlt werden kann
        mit den im Bestellvorgang angebotenen Zahlungsarten, zum Beispiel PayPal oder Kreditkarte.
      </p>

      <h2>§ 5 Laufzeit und Kündigung</h2>
      <p>
        Das Abo läuft monatlich und verlängert sich jeweils um einen Monat, wenn es nicht gekündigt wird. Ihr könnt jederzeit zum
        Ende des laufenden Monats kündigen, im Gastgeber-Bereich unter „Abo“ oder ohne Anmeldung über{" "}
        <Link href="/kuendigen">Verträge hier kündigen</Link>. Bereits bezahlte Zeiträume werden nicht anteilig erstattet,
        soweit kein gesetzliches Widerrufsrecht besteht. Nach Ende des Abos bleibt die erste angelegte Wohnung kostenlos
        erreichbar; die Gästeseiten weiterer Wohnungen werden deaktiviert, aber nicht gelöscht.
      </p>
      <p>
        Wir können das Abo mit einer Frist von einem Monat zum Monatsende kündigen. Das Recht zur außerordentlichen Kündigung
        aus wichtigem Grund bleibt für beide Seiten unberührt.
      </p>

      <h2>§ 6 Pflichten der Gastgeber</h2>
      <ul>
        <li>Ihr seid für die Inhalte eurer Gästemappen verantwortlich und habt die Rechte daran.</li>
        <li>
          Inhalte dürfen nicht rechtswidrig sein, keine Rechte Dritter verletzen und keine personenbezogenen Daten von Gästen
          enthalten.
        </li>
        <li>
          Wir dürfen Inhalte sperren, wenn sie offensichtlich rechtswidrig sind oder wir einen begründeten Hinweis darauf
          erhalten. Wir informieren euch darüber.
        </li>
      </ul>

      <h2>§ 7 Haftung</h2>
      <p>
        Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung von Leben, Körper oder Gesundheit und
        nach dem Produkthaftungsgesetz. Bei leichter Fahrlässigkeit haften wir nur bei Verletzung wesentlicher Vertragspflichten
        und begrenzt auf den vorhersehbaren, vertragstypischen Schaden. Im Übrigen ist die Haftung ausgeschlossen.
      </p>

      <h2>§ 8 Änderungen</h2>
      <p>
        Wir können diese Bedingungen mit Wirkung für die Zukunft ändern, wenn es dafür einen sachlichen Grund gibt. Wir
        informieren euch mindestens sechs Wochen vorher per E-Mail. Widersprecht ihr nicht innerhalb dieser Frist, gelten die
        neuen Bedingungen; darauf weisen wir in der Mitteilung hin. Bei Widerspruch könnt ihr zum Änderungszeitpunkt kündigen.
      </p>

      <h2>§ 9 Schlussbestimmungen</h2>
      <p>
        Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts. Bei Verbrauchern gilt diese Rechtswahl nur, soweit dadurch
        nicht der Schutz zwingender Vorschriften des Staates entzogen wird, in dem sie ihren gewöhnlichen Aufenthalt haben.
        Ist der Kunde Kaufmann, ist Gerichtsstand unser Sitz. Sollte eine Bestimmung unwirksam sein, bleiben die übrigen wirksam.
      </p>
    </LegalPage>
  );
}
