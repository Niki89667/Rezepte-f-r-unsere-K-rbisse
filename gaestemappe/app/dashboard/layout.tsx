import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "../login/actions";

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
        <form action={logout}>
          <button className="btn btn-ghost" style={{ minHeight: 38 }}>Abmelden</button>
        </form>
      </header>
      {children}
    </>
  );
}
