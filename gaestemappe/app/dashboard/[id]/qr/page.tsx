import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { currentUser } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/site-url";
import PrintButton from "./PrintButton";

// Druckvorlage zum Aufhängen in der Wohnung.
export default async function QrPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const { supabase } = await currentUser();
  const { data } = await supabase.from("properties").select("name, slug").eq("id", id).maybeSingle();
  if (!data) notFound();
  const url = `${await siteUrl()}/g/${data.slug}`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#14213d", light: "#ffffff" } });
  return (
    <main className="page" style={{ alignItems: "center", textAlign: "center" }}>
      <div className="row noprint" style={{ alignSelf: "stretch", justifyContent: "space-between" }}>
        <Link href={`/dashboard/${id}`}>← Zurück zum Bearbeiten</Link>
        <PrintButton />
      </div>
      <h1>Willkommen in {data.name}</h1>
      <p style={{ fontSize: 20 }}>Scannt den Code mit der Handykamera: WLAN, Hausregeln, Müll, Tipps und Abreise.</p>
      <p className="muted">Welcome · Welkom · Velkommen · Bienvenue · Witamy</p>
      {/* Das SVG erzeugt die Bibliothek aus unserer eigenen Adresse, nicht aus Nutzereingaben. */}
      <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="muted small" style={{ overflowWrap: "anywhere" }}>{url}</p>
    </main>
  );
}
