"use client";

import { useActionState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import { submitReport, type ReportState } from "./actions";

// Meldeverfahren nach Art. 16 Digital Services Act.
export default function MeldenPage() {
  const [state, action, pending] = useActionState<ReportState, FormData>(submitReport, {});
  return (
    <>
      <header className="topbar">
        <Link href="/">Gästemappe</Link>
      </header>
      <main className="page" style={{ maxWidth: 620 }}>
        <h1>Inhalt melden</h1>
        {state.ok ? (
          <p className="notice" role="status">Danke, eure Meldung ist eingegangen. Wir prüfen sie und informieren euch über unsere Entscheidung, wenn ihr eine E-Mail-Adresse angegeben habt.</p>
        ) : (
          <form action={action} className="card stack">
            <p className="muted">Hier könnt ihr Inhalte in einer Gästemappe melden, die ihr für rechtswidrig haltet.</p>
            <div className="field">
              <label htmlFor="url">Adresse der Gästemappe</label>
              <input id="url" name="url" required maxLength={500} placeholder="https://…/g/…" />
            </div>
            <div className="field">
              <label htmlFor="explanation">Welcher Inhalt, und warum ist er rechtswidrig?</label>
              <textarea id="explanation" name="explanation" rows={5} required maxLength={4000} />
            </div>
            <div className="grid2">
              <div className="field">
                <label htmlFor="name">Name (optional)</label>
                <input id="name" name="name" autoComplete="name" maxLength={200} />
              </div>
              <div className="field">
                <label htmlFor="email">E-Mail (optional, für Rückmeldung)</label>
                <input id="email" name="email" type="email" autoComplete="email" maxLength={200} />
              </div>
            </div>
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontWeight: 500, fontSize: 15 }}>
              <input type="checkbox" name="good_faith" required style={{ width: 20, height: 20, flex: "none", marginTop: 2 }} />
              Ich bin in gutem Glauben davon überzeugt, dass die Angaben in dieser Meldung richtig und vollständig sind.
            </label>
            {state.error && <div className="notice error" role="alert">{state.error}</div>}
            <button className="btn btn-dark" style={{ alignSelf: "flex-start" }} disabled={pending}>{pending ? "Sende …" : "Meldung absenden"}</button>
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}
