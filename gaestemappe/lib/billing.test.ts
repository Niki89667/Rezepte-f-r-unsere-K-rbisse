import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { allowedUnits, isNewer, subscriptionFromEvent, verifyPaddleSignature } from "./billing";

const SECRET = "pdl_ntfset_test_secret";
const sign = (body: string, ts: number, secret = SECRET) =>
  `ts=${ts};h1=${createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex")}`;

describe("verifyPaddleSignature", () => {
  const body = '{"event_type":"subscription.created"}';
  const now = 1_800_000_000;
  it("akzeptiert eine echte Signatur", () => expect(verifyPaddleSignature(body, sign(body, now), SECRET, now)).toBe(true));
  it("lehnt veränderten Inhalt ab", () => expect(verifyPaddleSignature(body + " ", sign(body, now), SECRET, now)).toBe(false));
  it("lehnt falsches Geheimnis ab", () => expect(verifyPaddleSignature(body, sign(body, now, "anders"), SECRET, now)).toBe(false));
  it("lehnt alte Nachrichten ab", () => expect(verifyPaddleSignature(body, sign(body, now - 600), SECRET, now)).toBe(false));
  it("lehnt fehlende oder kaputte Kopfzeilen ab", () => {
    expect(verifyPaddleSignature(body, null, SECRET, now)).toBe(false);
    expect(verifyPaddleSignature(body, "ts=abc;h1=xyz", SECRET, now)).toBe(false);
    expect(verifyPaddleSignature(body, sign(body, now), "", now)).toBe(false);
  });
});

describe("subscriptionFromEvent", () => {
  const event = {
    event_type: "subscription.updated",
    occurred_at: "2026-12-17T10:00:00Z",
    data: {
      id: "sub_01",
      status: "active",
      customer_id: "ctm_01",
      custom_data: { user_id: "11111111-1111-1111-1111-111111111111" },
      items: [{ quantity: 3, price: { id: "pri_01" } }],
      current_billing_period: { ends_at: "2027-01-17T10:00:00Z" },
      scheduled_change: { action: "cancel", effective_at: "2027-01-17T10:00:00Z" },
    },
  };
  it("liest alles Nötige aus", () => {
    expect(subscriptionFromEvent(event)).toEqual({
      owner_id: "11111111-1111-1111-1111-111111111111",
      paddle_subscription_id: "sub_01",
      paddle_customer_id: "ctm_01",
      status: "active",
      quantity: 3,
      price_id: "pri_01",
      current_period_end: "2027-01-17T10:00:00Z",
      cancel_at: "2027-01-17T10:00:00Z",
      last_event_at: "2026-12-17T10:00:00Z",
    });
  });
  it("ignoriert andere Ereignisse und kaputte Daten", () => {
    expect(subscriptionFromEvent({ ...event, event_type: "transaction.completed" })).toBeNull();
    expect(subscriptionFromEvent({ event_type: "subscription.created" })).toBeNull();
    expect(subscriptionFromEvent(null)).toBeNull();
  });
  it("übernimmt keine ungültige Nutzer-ID", () => {
    const bad = { ...event, data: { ...event.data, custom_data: { user_id: "'; drop table --" } } };
    expect(subscriptionFromEvent(bad)?.owner_id).toBeNull();
  });
});

describe("allowedUnits", () => {
  it("ohne Abo eine Wohnung", () => expect(allowedUnits(null)).toBe(1));
  it("mit aktivem Abo so viele wie gebucht", () => expect(allowedUnits({ status: "active", quantity: 4 })).toBe(4));
  it("bei hängender Zahlung noch kurz weiter", () => expect(allowedUnits({ status: "past_due", quantity: 4 })).toBe(4));
  it("nach Kündigung wieder eine", () => expect(allowedUnits({ status: "canceled", quantity: 4 })).toBe(1));
});

describe("isNewer", () => {
  it("vergleicht Zeitpunkte", () => {
    expect(isNewer("2026-12-17T10:00:00Z", null)).toBe(true);
    expect(isNewer("2026-12-17T10:00:00Z", "2026-12-17T11:00:00Z")).toBe(false);
    expect(isNewer("2026-12-17T12:00:00Z", "2026-12-17T11:00:00Z")).toBe(true);
  });
});
