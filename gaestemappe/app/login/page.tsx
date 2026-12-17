"use client";

import { useActionState } from "react";
import { sendMagicLink, type LoginState } from "./actions";
import Footer from "@/components/Footer";

export default function LoginPage() {
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, {});
  return (
    <>
    <main className="page" style={{ maxWidth: 440 }}>
      <h1>Anmelden</h1>
      <p className="muted">Wir schicken dir einen Link per E-Mail. Ein Passwort brauchst du nicht.</p>
      {state.ok ? (
        <div className="notice" role="status">Schau in dein Postfach und klicke auf den Link in der E-Mail.</div>
      ) : (
        <form action={action} className="stack">
          <div className="field">
            <label htmlFor="email">E-Mail-Adresse</label>
            <input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          {state.error && <div className="notice error" role="alert">{state.error}</div>}
          <button className="btn btn-dark" disabled={pending}>{pending ? "Sende …" : "Link schicken"}</button>
        </form>
      )}
      <p className="muted small">
        Mit der Anmeldung akzeptiert ihr unsere <a href="/agb">AGB</a>. Hinweise zum Datenschutz findet ihr in der{" "}
        <a href="/datenschutz">Datenschutzerklärung</a>.
      </p>
    </main>
    <Footer />
    </>
  );
}
