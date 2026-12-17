"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";
import { submitCancellation, type CancelState } from "./actions";

// Kündigungsbutton nach § 312k BGB: ohne Anmeldung, zwei Schritte, sofortige Bestätigung.
export default function KuendigenPage() {
  const [state, action, pending] = useActionState<CancelState, FormData>(submitCancellation, {});
  const [timing, setTiming] = useState("ordentlich");

  return (
    <>
      <header className="topbar">
        <Link href="/">Gästemappe</Link>
      </header>
      <main className="page" style={{ maxWidth: 620 }}>
        <h1>Verträge hier kündigen</h1>
        {state.done ? (
          <div className="card stack" role="status">
            <h2>Eure Kündigung ist eingegangen</h2>
            <p>
              Eingang: {new Date(state.done.at).toLocaleString("de-DE", { dateStyle: "long", timeStyle: "short" })} Uhr
            </p>
            <ul className="list" style={{ gap: 4 }}>
              <li>Name: {state.done.name}</li>
              <li>E-Mail: {state.done.email}</li>
              {state.done.contract && <li>Vertrag: {state.done.contract}</li>}
              <li>Art: {state.done.timing === "ordentlich" ? "Ordentliche Kündigung zum nächstmöglichen Zeitpunkt" : "Außerordentliche Kündigung"}</li>
            </ul>
            <p>
              {state.done.direct
                ? `Euer Abo ist gekündigt und endet ${state.done.endsAt ? "am " + new Date(state.done.endsAt).toLocaleDateString("de-DE") : "zum Ende des bezahlten Zeitraums"}.`
                : "Wir bearbeiten die Kündigung und bestätigen sie euch per E-Mail mit dem Datum, zu dem der Vertrag endet."}
            </p>
            <p className="muted small">
              {state.done.mailed ? `Eine Bestätigung haben wir an ${state.done.email} geschickt. ` : ""}
              Bitte speichert oder druckt diese Seite als Nachweis.
            </p>
          </div>
        ) : (
          <form action={action} className="card stack">
            <p className="muted">
              Hier könnt ihr euer Abo kündigen, auch ohne euch anzumelden. Wenn ihr angemeldet seid, kündigen wir direkt.
            </p>
            <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend style={{ fontWeight: 600, marginBottom: 6 }}>Art der Kündigung</legend>
              <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 500, fontSize: 16, minHeight: 44 }}>
                <input type="radio" name="timing" value="ordentlich" checked={timing === "ordentlich"} onChange={() => setTiming("ordentlich")} style={{ width: 20, height: 20 }} />
                Ordentlich, zum nächstmöglichen Zeitpunkt
              </label>
              <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 500, fontSize: 16, minHeight: 44 }}>
                <input type="radio" name="timing" value="ausserordentlich" checked={timing === "ausserordentlich"} onChange={() => setTiming("ausserordentlich")} style={{ width: 20, height: 20 }} />
                Außerordentlich (fristlos, mit Grund)
              </label>
            </fieldset>
            {timing === "ausserordentlich" && (
              <div className="field">
                <label htmlFor="reason">Grund</label>
                <textarea id="reason" name="reason" rows={3} required maxLength={2000} />
              </div>
            )}
            <div className="field">
              <label htmlFor="name">Vor- und Nachname</label>
              <input id="name" name="name" autoComplete="name" required maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="email">E-Mail-Adresse des Kontos</label>
              <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} />
            </div>
            <div className="field">
              <label htmlFor="contract">Vertrag (optional)</label>
              <input id="contract" name="contract" maxLength={500} placeholder="z. B. Abo für 3 Wohnungen" />
            </div>
            {state.error && <div className="notice error" role="alert">{state.error}</div>}
            <button className="btn btn-dark" style={{ alignSelf: "flex-start" }} disabled={pending}>
              {pending ? "Sende …" : "Jetzt kündigen"}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}
