"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { currentUser } from "@/lib/supabase/server";
import { cancelSubscription } from "@/lib/paddle";

export type CancelState = {
  done?: { at: string; name: string; email: string; contract: string; timing: string; direct: boolean };
  error?: string;
};

const clip = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

export async function submitCancellation(_prev: CancelState, form: FormData): Promise<CancelState> {
  const name = clip(form.get("name"), 200);
  const email = clip(form.get("email"), 200);
  const contract = clip(form.get("contract"), 500);
  const timing = form.get("timing") === "ausserordentlich" ? "ausserordentlich" : "ordentlich";
  const reason = clip(form.get("reason"), 2000);
  if (!name) return { error: "Bitte gebt euren Namen an." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Bitte gebt eine gültige E-Mail-Adresse an." };
  if (timing === "ausserordentlich" && !reason) return { error: "Bitte nennt bei einer außerordentlichen Kündigung den Grund." };

  const db = createAdminClient();
  const { data, error } = await db
    .from("cancellation_requests")
    .insert({ name, email, contract: contract || null, timing, reason: reason || null })
    .select("id, created_at")
    .single();
  if (error || !data) return { error: "Die Kündigung konnte gerade nicht gespeichert werden. Bitte schreibt uns per E-Mail." };

  // Angemeldete Gastgeber mit Abo: direkt bei Paddle kündigen.
  let direct = false;
  const { user } = await currentUser();
  if (user) {
    const { data: sub } = await db.from("subscriptions").select("paddle_subscription_id, status").eq("owner_id", user.id).maybeSingle();
    if (sub && sub.status !== "canceled") {
      try {
        await cancelSubscription(sub.paddle_subscription_id);
        direct = true;
        await db.from("cancellation_requests").update({ processed_at: new Date().toISOString() }).eq("id", data.id);
      } catch (e) {
        console.error("Kündigung bei Paddle fehlgeschlagen:", e);
      }
    }
  }
  return { done: { at: data.created_at, name, email, contract, timing, direct } };
}
