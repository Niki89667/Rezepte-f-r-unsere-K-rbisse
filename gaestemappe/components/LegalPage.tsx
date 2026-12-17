import Link from "next/link";
import { LEGAL_INCOMPLETE } from "@/lib/legal";
import Footer from "./Footer";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <header className="topbar">
        <Link href="/">Gästemappe</Link>
      </header>
      <main className="page legal">
        {LEGAL_INCOMPLETE && (
          <p className="notice error" role="note">
            Vorlage: Es fehlen noch Angaben in eckigen Klammern (Datei lib/legal.ts). Vor dem Start ausfüllen und rechtlich prüfen lassen.
          </p>
        )}
        <h1>{title}</h1>
        {children}
      </main>
      <Footer />
    </>
  );
}
