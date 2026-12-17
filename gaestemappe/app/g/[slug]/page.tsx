import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { localizeGuide, normalizeGuide, normalizeStore, TARGET_LANGS, type Lang } from "@/lib/guide";
import { pickLang } from "@/lib/ui-text";
import GuestView from "./GuestView";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function load(slug: string) {
  if (!/^[a-f0-9]{16}$/.test(slug)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_guide", { p_slug: slug });
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return null;
  const languages = ((row.languages ?? []) as string[]).filter((l): l is (typeof TARGET_LANGS)[number] =>
    (TARGET_LANGS as readonly string[]).includes(l),
  );
  return {
    name: String(row.name),
    guide: normalizeGuide(row.guide),
    store: normalizeStore(row.translations),
    langs: ["de", ...languages] as Lang[],
  };
}

export default async function GuestPage(props: { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { slug } = await props.params;
  const { lang: requested } = await props.searchParams;
  const data = await load(slug);
  if (!data) notFound();
  const lang = pickLang(data.langs, requested, (await headers()).get("accept-language"));
  const guide = localizeGuide(data.guide, data.store, lang);
  return <GuestView name={data.name} guide={guide} lang={lang} langs={data.langs} slug={slug} />;
}
