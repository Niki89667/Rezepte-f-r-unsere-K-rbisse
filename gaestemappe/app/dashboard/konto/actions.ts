"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { currentUser } from "@/lib/supabase/server";

export type DeleteState = { error?: string };

/** Löscht das Konto samt aller Wohnungen (Recht auf Löschung, Art. 17 DSGVO). */
export async function deleteAccount(_prev: DeleteState, form: FormData): Promise<DeleteState> {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login");
  if (String(form.get("confirm") ?? "").trim().toLowerCase() !== "löschen") {
    return { error: "Bitte tippt zur Bestätigung „löschen“ ein." };
  }
  const { data: sub } = await supabase.from("subscriptions").select("status").eq("owner_id", user.id).maybeSingle();
  if (sub && sub.status !== "canceled") {
    return { error: "Bitte kündigt zuerst euer Abo unter „Abo“. Danach könnt ihr das Konto löschen." };
  }
  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return { error: "Das Konto konnte nicht gelöscht werden. Bitte schreibt uns per E-Mail." };
  await supabase.auth.signOut();
  redirect("/?konto=geloescht");
}
