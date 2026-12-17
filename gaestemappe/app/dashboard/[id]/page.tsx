import { notFound } from "next/navigation";
import { currentUser } from "@/lib/supabase/server";
import { normalizeGuide, normalizeStore, TARGET_LANGS, type TargetLang } from "@/lib/guide";
import { siteUrl } from "@/lib/site-url";
import Editor from "./Editor";

export default async function EditPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const { supabase } = await currentUser();
  const { data } = await supabase.from("properties").select("id, slug, name, guide, languages, translations").eq("id", id).maybeSingle();
  if (!data) notFound();
  const langs = ((data.languages ?? []) as string[]).filter((l): l is TargetLang => (TARGET_LANGS as readonly string[]).includes(l));
  return (
    <main className="page">
      <Editor
        id={data.id}
        initialName={data.name}
        initialGuide={normalizeGuide(data.guide)}
        initialLangs={langs}
        initialStore={normalizeStore(data.translations)}
        guestUrl={`${await siteUrl()}/g/${data.slug}`}
      />
    </main>
  );
}
