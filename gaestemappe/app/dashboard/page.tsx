import Link from "next/link";
import { currentUser } from "@/lib/supabase/server";
import { createProperty, unitUsage } from "./actions";

export default async function Dashboard() {
  const { supabase } = await currentUser();
  const { data: properties } = await supabase.from("properties").select("id, name, updated_at").order("created_at").order("id");
  const { used, allowed } = await unitUsage();
  return (
    <main className="page">
      <h1>Deine Wohnungen</h1>
      {properties && properties.length > 0 ? (
        <ul className="list">
          {properties.map((p, i) => (
            <li key={p.id} className="card row" style={{ justifyContent: "space-between" }}>
              <div>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div className="muted small">Zuletzt geändert: {new Date(p.updated_at).toLocaleDateString("de-DE")}</div>
                {i >= allowed && <div className="status-warn small">Gästeseite inaktiv: nicht im Abo enthalten</div>}
              </div>
              <Link className="btn btn-dark" href={`/dashboard/${p.id}`}>Bearbeiten</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Noch keine Wohnung angelegt. Fang mit der ersten an.</p>
      )}
      <form action={createProperty} className="card stack">
        <h2>Neue Wohnung</h2>
        <p className="muted small">
          {used} von {allowed} Wohnungen genutzt.{" "}
          {used >= allowed && <Link href="/dashboard/abo">Für weitere Wohnungen braucht ihr ein Abo.</Link>}
        </p>
        <div className="field">
          <label htmlFor="name">Name der Wohnung</label>
          <input id="name" name="name" required maxLength={100} placeholder="z. B. Möwenblick" />
        </div>
        <button className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Anlegen</button>
      </form>
    </main>
  );
}
