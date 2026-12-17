import { NextResponse, type NextRequest } from "next/server";
import { isNewer, subscriptionFromEvent, verifyPaddleSignature } from "@/lib/billing";
import { createAdminClient } from "@/lib/supabase/admin";

// Paddle meldet hier jede Änderung an einem Abo (abgeschlossen, geändert, gekündigt …).
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const secret = process.env.PADDLE_WEBHOOK_SECRET ?? "";
  if (!verifyPaddleSignature(raw, request.headers.get("paddle-signature"), secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  let event: unknown;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const row = subscriptionFromEvent(event);
  if (!row) return NextResponse.json({ ok: true, ignored: true });

  const db = createAdminClient();
  const { data: existing } = await db
    .from("subscriptions")
    .select("owner_id, last_event_at")
    .eq("paddle_subscription_id", row.paddle_subscription_id)
    .maybeSingle();

  const ownerId = row.owner_id ?? existing?.owner_id;
  if (!ownerId) {
    // Ohne Zuordnung zu einem Gastgeber können wir nichts tun. 200, damit Paddle nicht endlos wiederholt.
    console.error("Paddle-Abo ohne user_id:", row.paddle_subscription_id);
    return NextResponse.json({ ok: true, unassigned: true });
  }
  if (existing && !isNewer(row.last_event_at, existing.last_event_at)) {
    return NextResponse.json({ ok: true, stale: true });
  }
  const { error } = await db.from("subscriptions").upsert({ ...row, owner_id: ownerId }, { onConflict: "owner_id" });
  if (error) {
    console.error("Abo konnte nicht gespeichert werden:", error.message);
    return NextResponse.json({ error: "db" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
