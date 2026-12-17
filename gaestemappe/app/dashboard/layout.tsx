import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "../login/actions";
import Footer from "@/components/Footer";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  async function logout() {
    "use server";
    await signOut();
    redirect("/login");
  }
  return (
    <>
      <header className="topbar noprint">
        <Link href="/dashboard">Gästemappe</Link>
        <div className="row">
          <Link href="/dashboard/abo" style={{ fontSize: 16, fontWeight: 600 }}>Abo</Link>
          <Link href="/dashboard/konto" style={{ fontSize: 16, fontWeight: 600 }}>Konto</Link>
          <form action={logout}>
            <button className="btn btn-ghost" style={{ minHeight: 38 }}>Abmelden</button>
          </form>
        </div>
      </header>
      {children}
      <Footer />
    </>
  );
}
