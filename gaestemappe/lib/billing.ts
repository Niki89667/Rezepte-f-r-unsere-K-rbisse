// Bezahlung über Paddle (Paddle Billing). Paddle verkauft als "Merchant of Record"
// in unserem Namen: PayPal, Karte, Apple Pay, Google Pay, Mehrwertsteuer und Rechnungen
// übernimmt Paddle. Hier steht nur reine Logik, damit sie sich testen lässt.

import { createHmac, timingSafeEqual } from "node:crypto";

/** So viele Wohnungen sind ohne Abo kostenlos. */
export const FREE_UNITS = 1;

/** Abo-Zustände, in denen bezahlte Wohnungen aktiv sind. past_due = Zahlung hängt, kurze Kulanz. */
export const ACTIVE_STATUSES = ["active", "trialing", "past_due"] as const;

export type Subscription = {
  status: string;
  quantity: number;
  current_period_end: string | null;
  cancel_at: string | null;
};

/** Wie viele Wohnungen dürfen aktiv sein? Ein Abo zählt Wohnungen insgesamt, mindestens die freie. */
export function allowedUnits(sub: Pick<Subscription, "status" | "quantity"> | null | undefined): number {
  if (!sub || !(ACTIVE_STATUSES as readonly string[]).includes(sub.status)) return FREE_UNITS;
  return Math.max(FREE_UNITS, sub.quantity);
}

// ---------- Webhook-Signatur ----------
// Paddle schickt die Kopfzeile "Paddle-Signature: ts=1700000000;h1=<hex>".
// Signiert wird "<ts>:<roher Body>" mit HMAC-SHA256 und dem Webhook-Geheimnis.

export function verifyPaddleSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
  toleranceSeconds = 300,
): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(
    header.split(";").map((p) => {
      const i = p.indexOf("=");
      return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
    }),
  );
  const ts = Number(parts.ts);
  const h1 = parts.h1;
  if (!Number.isFinite(ts) || !h1 || !/^[a-f0-9]{64}$/i.test(h1)) return false;
  // Alte Nachrichten ablehnen, damit niemand eine mitgeschnittene erneut schicken kann.
  if (Math.abs(nowSeconds - ts) > toleranceSeconds) return false;
  const expected = createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest();
  const given = Buffer.from(h1, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// ---------- Ereignisse auswerten ----------

export type SubscriptionRow = {
  owner_id: string | null;
  paddle_subscription_id: string;
  paddle_customer_id: string | null;
  status: string;
  quantity: number;
  price_id: string | null;
  current_period_end: string | null;
  cancel_at: string | null;
  last_event_at: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PaddleEvent = {
  event_type?: unknown;
  occurred_at?: unknown;
  data?: {
    id?: unknown;
    status?: unknown;
    customer_id?: unknown;
    custom_data?: { user_id?: unknown } | null;
    items?: { quantity?: unknown; price?: { id?: unknown } }[];
    current_billing_period?: { ends_at?: unknown } | null;
    scheduled_change?: { action?: unknown; effective_at?: unknown } | null;
  };
};

const s = (v: unknown) => (typeof v === "string" ? v : null);

/** Macht aus einem Paddle-Ereignis eine Zeile für unsere Tabelle. null = für uns nicht relevant. */
export function subscriptionFromEvent(event: unknown): SubscriptionRow | null {
  const e = (event ?? {}) as PaddleEvent;
  const type = s(e.event_type);
  if (!type || !type.startsWith("subscription.")) return null;
  const d = e.data ?? {};
  const id = s(d.id);
  const status = s(d.status);
  const occurred = s(e.occurred_at);
  if (!id || !status || !occurred) return null;
  const userId = s(d.custom_data?.user_id);
  const item = Array.isArray(d.items) ? d.items[0] : undefined;
  const qty = Number(item?.quantity);
  const change = d.scheduled_change;
  return {
    owner_id: userId && UUID.test(userId) ? userId : null,
    paddle_subscription_id: id,
    paddle_customer_id: s(d.customer_id),
    status,
    quantity: Number.isInteger(qty) && qty >= 0 && qty <= 1000 ? qty : 1,
    price_id: s(item?.price?.id),
    current_period_end: s(d.current_billing_period?.ends_at),
    cancel_at: change && s(change.action) === "cancel" ? s(change.effective_at) : null,
    last_event_at: occurred,
  };
}

/** Paddle stellt Ereignisse nicht immer in der richtigen Reihenfolge zu. Ältere ignorieren wir. */
export function isNewer(incoming: string, stored: string | null | undefined): boolean {
  if (!stored) return true;
  return new Date(incoming).getTime() >= new Date(stored).getTime();
}
