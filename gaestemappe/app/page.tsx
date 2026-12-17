import Link from "next/link";

export default function Home() {
  return (
    <main>
      <section className="hero" style={{ padding: "56px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
          <h1 style={{ fontSize: "clamp(34px, 7vw, 52px)" }}>Die Gästemappe fürs Handy</h1>
          <p style={{ fontSize: 19, maxWidth: 620 }}>
            WLAN, Hausregeln, Mülltrennung, Tipps und Abreise: Eure Gäste scannen einen QR-Code und haben alles dabei.
            In ihrer eigenen Sprache.
          </p>
          <div className="row">
            <Link className="btn btn-primary" href="/login">Kostenlos starten</Link>
          </div>
        </div>
      </section>
      <section className="page">
        <div className="grid2">
          {[
            ["Kein Ordner mehr", "Änderungen sind sofort bei den Gästen. Nichts neu drucken."],
            ["Automatisch übersetzt", "Ihr schreibt auf Deutsch, Gäste lesen Englisch, Niederländisch, Dänisch, Französisch oder Polnisch."],
            ["Müll richtig getrennt", "Welche Tonne wofür, wo sie steht und wann sie abgeholt wird."],
            ["Weniger Anrufe", "WLAN-Passwort mit einem Tipp kopieren, Checkliste für die Abreise."],
          ].map(([t, x]) => (
            <div key={t} className="card stack" style={{ gap: 6 }}>
              <h3>{t}</h3>
              <p className="muted">{x}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
