import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { LEGAL as L } from "@/lib/legal";

export const metadata: Metadata = { title: "Widerruf & Erstattung · Gästemappe" };

export default function Erstattung() {
  return (
    <LegalPage title="Widerruf und Erstattung">
      <p className="muted">Stand: {L.updated}</p>
      <h2>Wer verkauft das Abo?</h2>
      <p>
        Bestellungen wickelt unser Wiederverkäufer Paddle.com Market Limited als Merchant of Record ab. Paddle ist euer
        Vertragspartner für Kauf, Zahlung, Rechnung und Erstattung.
      </p>
      <h2>Widerrufsrecht für Verbraucher</h2>
      <p>
        Verbraucher können den Kauf innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen. Es gelten die
        Käuferbedingungen und die Erstattungsrichtlinie von Paddle (paddle.com/legal/refund-policy).
      </p>
      <h2>Erstattung anfragen</h2>
      <p>
        Erstattungen fragt ihr innerhalb von 14 Tagen nach dem Kauf über paddle.net (dort findet ihr eure Bestellung mit der
        E-Mail-Adresse) oder per E-Mail an {L.email} an. Wir leiten Anfragen an Paddle weiter.
      </p>
      <h2>Kündigung</h2>
      <p>
        Das Abo ist monatlich kündbar, im Gastgeber-Bereich unter „Abo“ oder ohne Anmeldung über „Verträge hier kündigen“. Nach
        Ablauf der Widerrufsfrist werden bezahlte Zeiträume nicht anteilig erstattet.
      </p>
    </LegalPage>
  );
}
