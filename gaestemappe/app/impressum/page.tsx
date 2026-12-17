import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { LEGAL as L } from "@/lib/legal";

export const metadata: Metadata = { title: "Impressum · Gästemappe" };

export default function Impressum() {
  return (
    <LegalPage title="Impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        {L.provider}
        <br />
        {L.street}
        <br />
        {L.city}
        <br />
        {L.country}
      </p>
      <p>Vertreten durch: {L.representatives}</p>

      <h2>Kontakt</h2>
      <p>
        E-Mail: {L.email}
        <br />
        Telefon: {L.phone}
      </p>

      {L.register && (
        <>
          <h2>Registereintrag</h2>
          <p>{L.register}</p>
        </>
      )}

      {L.vatId && (
        <>
          <h2>Umsatzsteuer-ID</h2>
          <p>Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: {L.vatId}</p>
        </>
      )}

      {L.contentResponsible && (
        <>
          <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
          <p>{L.contentResponsible}</p>
        </>
      )}

      <h2>Inhalte der Gastgeber</h2>
      <p>
        Die Inhalte der einzelnen Gästemappen stellen die jeweiligen Gastgeber ein und verantworten sie selbst. Rechtswidrige Inhalte
        könnt ihr über <a href="/melden">Inhalt melden</a> oder unter {L.email} melden (Kontaktstelle nach Art. 11 und 12 der Verordnung (EU)
        2022/2065, Digital Services Act). Kommunikation ist auf Deutsch und Englisch möglich.
      </p>

      <h2>Verbraucherstreitbeilegung</h2>
      <p>
        Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
        teilzunehmen.
      </p>
    </LegalPage>
  );
}
