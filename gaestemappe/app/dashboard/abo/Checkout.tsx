"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useState } from "react";

type PaddleGlobal = {
  Environment: { set: (env: string) => void };
  Initialize: (opts: { token: string; eventCallback?: (e: { name?: string }) => void }) => void;
  Checkout: {
    open: (opts: {
      items: { priceId: string; quantity: number }[];
      customer?: { email: string };
      customData?: Record<string, string>;
      settings?: { displayMode?: string; locale?: string; allowLogout?: boolean };
    }) => void;
  };
};
declare global {
  interface Window {
    Paddle?: PaddleGlobal;
  }
}

// Öffnet den Bezahl-Dialog von Paddle. Dort wählen Kunden PayPal, Karte, Apple Pay oder Google Pay.
export default function Checkout(props: { userId: string; email: string; minQuantity: number; priceLabel: string }) {
  const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
  const priceId = process.env.NEXT_PUBLIC_PADDLE_PRICE_ID;
  const env = process.env.NEXT_PUBLIC_PADDLE_ENV === "production" ? "production" : "sandbox";
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [qty, setQty] = useState(Math.max(2, props.minQuantity));
  const [done, setDone] = useState(false);

  if (!token || !priceId) {
    return <p className="notice error">Bezahlung ist noch nicht eingerichtet (Paddle-Schlüssel fehlen, siehe .env.example).</p>;
  }

  const init = () => {
    const P = window.Paddle;
    if (!P) return;
    if (env === "sandbox") P.Environment.set("sandbox");
    P.Initialize({
      token,
      eventCallback: (e) => {
        if (e.name === "checkout.completed") {
          setDone(true);
          // Paddle meldet das Abo per Webhook. Kurz warten, dann neu laden.
          setTimeout(() => router.refresh(), 4000);
        }
      },
    });
    setReady(true);
  };

  const open = () =>
    window.Paddle?.Checkout.open({
      items: [{ priceId, quantity: qty }],
      customer: { email: props.email },
      customData: { user_id: props.userId },
      settings: { displayMode: "overlay", locale: "de", allowLogout: false },
    });

  return (
    <div className="stack">
      <Script src="https://cdn.paddle.com/paddle/v2/paddle.js" onLoad={init} onReady={init} />
      {done ? (
        <p className="notice" role="status">Danke! Euer Abo wird aktiviert. Die Seite lädt gleich neu.</p>
      ) : (
        <>
          <div className="field" style={{ maxWidth: 220 }}>
            <label htmlFor="qty">Wohnungen insgesamt</label>
            <input id="qty" type="number" min={Math.max(2, props.minQuantity)} max={200} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} />
          </div>
          <p className="muted small">{props.priceLabel} Bezahlen per PayPal, Kreditkarte, Apple Pay oder Google Pay.</p>
          <button className="btn btn-primary" style={{ alignSelf: "flex-start" }} disabled={!ready} onClick={open}>
            {ready ? "Zahlungspflichtig bestellen" : "Lädt …"}
          </button>
          <p className="muted small">
            Der Kauf erfolgt über unseren Wiederverkäufer Paddle.com. Es gelten unsere <a href="/agb">AGB</a> und die
            Käuferbedingungen von Paddle. Monatlich kündbar.
          </p>
        </>
      )}
    </div>
  );
}
