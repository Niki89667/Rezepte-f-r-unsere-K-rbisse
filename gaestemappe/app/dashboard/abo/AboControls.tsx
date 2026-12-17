"use client";

import { useActionState, useState } from "react";
import { cancelMySubscription, updateQuantity, type AboResult } from "./actions";

export default function AboControls(props: { quantity: number; used: number; cancelAt: string | null }) {
  const [state, action, pending] = useActionState<AboResult | null, FormData>(updateQuantity, null);
  const [confirm, setConfirm] = useState(false);
  const [cancelMsg, setCancelMsg] = useState<AboResult | null>(null);

  return (
    <div className="stack">
      <form action={action} className="row" style={{ alignItems: "flex-end" }}>
        <div className="field" style={{ maxWidth: 220 }}>
          <label htmlFor="quantity">Wohnungen insgesamt</label>
          <input id="quantity" name="quantity" type="number" min={Math.max(1, props.used)} max={200} defaultValue={props.quantity} />
        </div>
        <button className="btn btn-dark" disabled={pending}>Anzahl ändern</button>
      </form>
      {state && <p role="status" className={state.ok ? "status-ok" : "status-warn"}>{state.message}</p>}

      {props.cancelAt ? (
        <p className="notice">Gekündigt zum {new Date(props.cancelAt).toLocaleDateString("de-DE")}.</p>
      ) : confirm ? (
        <div className="row">
          <span>Abo wirklich kündigen? Es endet zum Ende des bezahlten Zeitraums.</span>
          <button className="btn btn-danger" onClick={async () => setCancelMsg(await cancelMySubscription())}>Ja, jetzt kündigen</button>
          <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Abbrechen</button>
        </div>
      ) : (
        <button className="btn btn-danger" style={{ alignSelf: "flex-start" }} onClick={() => setConfirm(true)}>Abo kündigen …</button>
      )}
      {cancelMsg && <p role="status" className={cancelMsg.ok ? "status-ok" : "status-warn"}>{cancelMsg.message}</p>}
    </div>
  );
}
