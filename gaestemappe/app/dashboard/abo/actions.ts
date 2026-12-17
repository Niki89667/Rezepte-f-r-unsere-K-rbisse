"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase/server";
import { cancelSubscription, changeQuantity } from "@/lib/paddle";

export type AboResult = { ok: boolean; message: string };

async function mySubscription() {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("subscriptions").select("paddle_subscription_id, price_id, status").eq("owner_id", user.id).maybeSingle();
  return data;
}

export async function updateQuantity(_prev: AboResult | null, form: FormData): Promise<AboResult> {
  const qty = Number(form.get("quantity"));
  if (!Number.isInteger(qty) || qty < 1 || qty > 200) return { ok: false, message: "Bitte eine Zahl zwischen 1 und 200 eingeben." };
  const sub = await mySubscription();
  if (!sub || sub.status === "canceled" || !sub.price_id) return { ok: false, message: "Kein aktives Abo gefunden." };
  try {
    await changeQuantity(sub.paddle_subscription_id, sub.price_id, qty);
  } catch {
    return { ok: false, message: "Die Änderung hat nicht geklappt. Bitte später noch einmal versuchen." };
  }
  revalidatePath("/dashboard/abo");
  return { ok: true, message: "Geändert. Es kann einen Moment dauern, bis die neue Anzahl hier erscheint." };
}

export async function cancelMySubscription(): Promise<AboResult> {
  const sub = await mySubscription();
  if (!sub || sub.status === "canceled") return { ok: false, message: "Kein aktives Abo gefunden." };
  try {
    await cancelSubscription(sub.paddle_subscription_id);
  } catch {
    return { ok: false, message: "Kündigen hat nicht geklappt. Bitte nutzt „Verträge hier kündigen“ unten auf der Seite." };
  }
  revalidatePath("/dashboard/abo");
  return { ok: true, message: "Gekündigt. Das Abo endet zum Ende des bezahlten Zeitraums." };
}
