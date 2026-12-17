"use client";

import { useActionState } from "react";
import { deleteAccount, type DeleteState } from "./actions";

export default function KontoPage() {
  const [state, action, pending] = useActionState<DeleteState, FormData>(deleteAccount, {});
  return (
    <main className="page" style={{ maxWidth: 620 }}>
      <h1>Konto</h1>
      <form action={action} className="card stack" style={{ borderColor: "#fecaca" }}>
        <h2>Konto löschen</h2>
        <p>
          Löscht euer Konto, alle Wohnungen, Übersetzungen und QR-Codes sofort und endgültig. Gäste können eure Mappen danach
          nicht mehr öffnen. Rechnungen bleiben bei Paddle, weil sie gesetzlich aufbewahrt werden müssen.
        </p>
        <div className="field" style={{ maxWidth: 280 }}>
          <label htmlFor="confirm">Zur Bestätigung „löschen“ eintippen</label>
          <input id="confirm" name="confirm" autoComplete="off" />
        </div>
        {state.error && <div className="notice error" role="alert">{state.error}</div>}
        <button className="btn btn-danger" style={{ alignSelf: "flex-start" }} disabled={pending}>Konto endgültig löschen</button>
      </form>
    </main>
  );
}
