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
          <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontWeight: 500, fontSize: 15 }}>
            <input type="checkbox" name="terms" required style={{ width: 20, height: 20, flex: "none", marginTop: 2 }} />
            <span>
              Ich akzeptiere die <a href="/agb" target="_blank">AGB</a> und den <a href="/avv" target="_blank">Vertrag zur Auftragsverarbeitung</a>.
              Hinweise zum Datenschutz stehen in der <a href="/datenschutz" target="_blank">Datenschutzerklärung</a>.
            </span>
          </label>
          {state.error && <div className="notice error" role="alert">{state.error}</div>}
          <button className="btn btn-dark" disabled={pending}>{pending ? "Sende …" : "Link schicken"}</button>
        </form>
      )}
    </main>
    <Footer />
    </>
  );
}
