"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/supabase/server";
import {
  defaultGuide,
  normalizeGuide,
  normalizeStore,
  setManualTranslation,
  TARGET_LANGS,
  type TargetLang,
} from "@/lib/guide";
import { translateGuide, translatorFromEnv } from "@/lib/translate";
import { allowedUnits } from "@/lib/billing";

async function requireUser() {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login");
  return supabase;
}

/** Wie viele Wohnungen hat der Gastgeber, und wie viele darf er aktiv haben? */
export async function unitUsage() {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login");
  const [{ count }, { data: sub }] = await Promise.all([
    supabase.from("properties").select("id", { count: "exact", head: true }),
    supabase.from("subscriptions").select("status, quantity").eq("owner_id", user.id).maybeSingle(),
  ]);
  return { used: count ?? 0, allowed: allowedUnits(sub) };
}

function cleanLangs(input: unknown): TargetLang[] {
  return Array.isArray(input) ? TARGET_LANGS.filter((l) => input.includes(l)) : [];
}

export async function createProperty(form: FormData) {
  const supabase = await requireUser();
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  if (!name) return;
  const { used, allowed } = await unitUsage();
  if (used >= allowed) redirect("/dashboard/abo?mehr=1");
  const { data, error } = await supabase
    .from("properties")
    .insert({ name, guide: defaultGuide(), languages: ["en"] })
    .select("id")
    .single();
  if (error || !data) throw new Error("Wohnung konnte nicht angelegt werden.");
  redirect(`/dashboard/${data.id}`);
}

export type ActionResult = { ok: boolean; message: string };

/** Speichert die Inhalte. Die Mappe kommt als JSON aus dem Editor und wird geprüft. */
export async function saveProperty(id: string, name: string, guideInput: unknown, langsInput: unknown): Promise<ActionResult> {
  const supabase = await requireUser();
  const cleanName = String(name ?? "").trim().slice(0, 100);
  if (!cleanName) return { ok: false, message: "Bitte einen Namen für die Wohnung eingeben." };
  const { error } = await supabase
    .from("properties")
    .update({ name: cleanName, guide: normalizeGuide(guideInput), languages: cleanLangs(langsInput) })
    .eq("id", id);
  if (error) return { ok: false, message: "Speichern hat nicht geklappt." };
  revalidatePath(`/dashboard/${id}`);
  return { ok: true, message: "Gespeichert. Gäste sehen die Änderung sofort." };
}

/** Übersetzt, was fehlt oder sich geändert hat. Speichert vorher nichts: erst speichern, dann übersetzen. */
export async function translateProperty(id: string): Promise<ActionResult & { translations?: unknown }> {
  const supabase = await requireUser();
  const translator = translatorFromEnv();
  if (!translator) {
    return { ok: false, message: "Kein Übersetzungsdienst eingerichtet. Trage DEEPL_API_KEY oder LIBRETRANSLATE_URL ein." };
  }
  const { data, error } = await supabase.from("properties").select("guide, languages, translations").eq("id", id).single();
  if (error || !data) return { ok: false, message: "Wohnung nicht gefunden." };
  try {
    const { store, translated } = await translateGuide(
      normalizeGuide(data.guide),
      normalizeStore(data.translations),
      cleanLangs(data.languages),
      translator,
    );
    const { error: upErr } = await supabase.from("properties").update({ translations: store }).eq("id", id);
    if (upErr) return { ok: false, message: "Übersetzung konnte nicht gespeichert werden." };
    revalidatePath(`/dashboard/${id}`);
    return {
      ok: true,
      message: translated ? `${translated} Texte übersetzt.` : "Alles war schon aktuell.",
      translations: store,
    };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Übersetzen hat nicht geklappt." };
  }
}

/** Eine Übersetzung von Hand korrigieren. */
export async function correctTranslation(id: string, lang: string, path: string, text: string): Promise<ActionResult & { translations?: unknown }> {
  const supabase = await requireUser();
  if (!(TARGET_LANGS as readonly string[]).includes(lang)) return { ok: false, message: "Unbekannte Sprache." };
  const { data, error } = await supabase.from("properties").select("guide, translations").eq("id", id).single();
  if (error || !data) return { ok: false, message: "Wohnung nicht gefunden." };
  const store = setManualTranslation(
    normalizeGuide(data.guide),
    normalizeStore(data.translations),
    lang as TargetLang,
    path,
    String(text).slice(0, 4000),
  );
  const { error: upErr } = await supabase.from("properties").update({ translations: store }).eq("id", id);
  if (upErr) return { ok: false, message: "Korrektur konnte nicht gespeichert werden." };
  return { ok: true, message: "Korrektur gespeichert.", translations: store };
}

export async function deleteProperty(id: string) {
  const supabase = await requireUser();
  await supabase.from("properties").delete().eq("id", id);
  redirect("/dashboard");
}
