import { redirect } from "next/navigation";
import { allowedUnits, FREE_UNITS } from "@/lib/billing";
import { LEGAL } from "@/lib/legal";
import { currentUser } from "@/lib/supabase/server";
import AboControls from "./AboControls";
import Checkout from "./Checkout";

const STATUS: Record<string, string> = {
  active: "Aktiv",
  trialing: "Testphase",
  past_due: "Zahlung offen",
  paused: "Pausiert",
  canceled: "Beendet",
};

export default async function AboPage() {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login");
  const [{ data: sub }, { count }] = await Promise.all([
    supabase.from("subscriptions").select("status, quantity, current_period_end, cancel_at").eq("owner_id", user.id).maybeSingle(),
    supabase.from("properties").select("id", { count: "exact", head: true }),
  ]);
  const used = count ?? 0;
  const allowed = allowedUnits(sub);
  const hasSub = sub && sub.status !== "canceled";

  return (
    <main className="page" style={{ maxWidth: 760 }}>
      <h1>Abo</h1>
      <div className="card stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="muted small">Wohnungen</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: "var(--navy)" }}>
              {used} von {allowed}
            </div>
          </div>
          <div>
            <div className="muted small">Tarif</div>
            <div style={{ fontWeight: 600 }}>{hasSub ? `Abo: ${STATUS[sub.status] ?? sub.status}` : `Kostenlos (${FREE_UNITS} Wohnung)`}</div>
            {hasSub && sub.current_period_end && !sub.cancel_at && (
              <div className="muted small">Nächste Abrechnung: {new Date(sub.current_period_end).toLocaleDateString("de-DE")}</div>
            )}
          </div>
        </div>
        {used > allowed && (
          <p className="notice error">
            Ihr habt mehr Wohnungen als gebucht. Die Gästeseiten der neuesten {used - allowed} Wohnung(en) sind deaktiviert, bis ihr
            mehr Wohnungen bucht.
          </p>
        )}
        {sub?.status === "past_due" && <p className="notice error">Die letzte Zahlung ist fehlgeschlagen. Bitte prüft eure Zahlungsart bei Paddle.</p>}
      </div>

      <section className="card stack">
        {hasSub ? (
          <>
            <h2>Abo verwalten</h2>
            <AboControls quantity={sub.quantity} used={used} cancelAt={sub.cancel_at} />
          </>
        ) : (
          <>
            <h2>Mehr Wohnungen buchen</h2>
            <Checkout userId={user.id} email={user.email ?? ""} minQuantity={used} priceLabel={LEGAL.price} />
          </>
        )}
      </section>
    </main>
  );
}
