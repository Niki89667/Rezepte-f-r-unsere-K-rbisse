"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/mail";

export type ReportState = { ok?: boolean; error?: string };
const clip = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

export async function submitReport(_prev: ReportState, form: FormData): Promise<ReportState> {
  const url = clip(form.get("url"), 500);
  const explanation = clip(form.get("explanation"), 4000);
  const name = clip(form.get("name"), 200);
  const email = clip(form.get("email"), 200);
  const goodFaith = form.get("good_faith") === "on";
  if (!url) return { error: "Bitte gebt die Adresse der Gästemappe an." };
  if (!explanation) return { error: "Bitte erklärt, warum der Inhalt rechtswidrig ist." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Die E-Mail-Adresse ist ungültig." };
  if (!goodFaith) return { error: "Bitte bestätigt, dass eure Angaben nach bestem Wissen richtig sind." };

  const { error } = await createAdminClient()
    .from("content_reports")
    .insert({ url, explanation, name: name || null, email: email || null, good_faith: goodFaith });
  if (error) return { error: "Die Meldung konnte gerade nicht gespeichert werden. Bitte schreibt uns per E-Mail." };

  if (email) {
    await sendMail({ to: email, subject: "Eingangsbestätigung eurer Meldung", text: `Wir haben eure Meldung zu ${url} erhalten und prüfen sie. Über unsere Entscheidung informieren wir euch.` }).catch(() => false);
  }
  if (process.env.OPERATOR_EMAIL) {
    await sendMail({ to: process.env.OPERATOR_EMAIL, subject: "Neue Meldung eines Inhalts", text: `Adresse: ${url}\n\n${explanation}\n\nVon: ${name || "-"} <${email || "-"}>`, replyTo: email || undefined }).catch(() => false);
  }
  return { ok: true };
}
