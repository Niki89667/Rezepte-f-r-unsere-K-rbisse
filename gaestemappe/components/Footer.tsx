import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer noprint">
      <Link href="/impressum">Impressum</Link>
      <Link href="/datenschutz">Datenschutz</Link>
      <Link href="/agb">AGB</Link>
      <Link href="/erstattung">Widerruf &amp; Erstattung</Link>
      <Link href="/kuendigen">Verträge hier kündigen</Link>
      <Link href="/melden">Inhalt melden</Link>
    </footer>
  );
}
