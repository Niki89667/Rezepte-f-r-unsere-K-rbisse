// Aufrufe an die Paddle-Schnittstelle (nur auf dem Server).

function base() {
  return process.env.NEXT_PUBLIC_PADDLE_ENV === "production" ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";
}

async function call(path: string, method: string, body: unknown) {
  const key = process.env.PADDLE_API_KEY;
  if (!key) throw new Error("PADDLE_API_KEY fehlt.");
  const res = await fetch(base() + path, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Paddle antwortet mit Fehler ${res.status}.`);
  return res.json();
}

/** Kündigt zum Ende des bezahlten Zeitraums. */
export function cancelSubscription(subscriptionId: string) {
  return call(`/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`, "POST", { effective_from: "next_billing_period" });
}

/** Ändert die Zahl der Wohnungen. Mehr kostet sofort anteilig, weniger wird verrechnet. */
export function changeQuantity(subscriptionId: string, priceId: string, quantity: number) {
  return call(`/subscriptions/${encodeURIComponent(subscriptionId)}`, "PATCH", {
    items: [{ price_id: priceId, quantity }],
    proration_billing_mode: "prorated_immediately",
  });
}
