"use client";

import { useState } from "react";
import { BIN_COLORS, TIP_CATEGORIES, type Guide, type Lang, type TipCategory } from "@/lib/guide";
import { UI } from "@/lib/ui-text";

type Tab = "home" | "wifi" | "rules" | "trash" | "tips" | "checkout";

const ICONS: Record<Tab, React.ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5V21H3zM9 21v-6h6v6" />,
  wifi: <path d="M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.2a5 5 0 0 1 7 0M12 19.5h.01" />,
  rules: <path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" />,
  trash: <path d="M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15M10 11v6M14 11v6" />,
  tips: <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  checkout: <path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" />,
};

/** Zeichnung für den Kopf der Startseite. */
function Scene() {
  return (
    <svg viewBox="0 0 390 170" width="100%" aria-hidden="true" style={{ display: "block", borderRadius: 16 }}>
      <rect width="390" height="110" fill="#9fd3e6" />
      <circle cx="320" cy="45" r="24" fill="#ffd36b" />
      <path d="M150 40 q7 -7 14 0 q7 -7 14 0" stroke="#12355b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <rect y="95" width="390" height="50" fill="#2f7fa8" />
      <path d="M0 108 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#d9f1f9" strokeWidth="2" fill="none" />
      <path d="M0 130 q90 -26 200 -8 t190 0 v48 h-390z" fill="#f2dfb4" />
      <rect x="206" y="78" width="104" height="70" fill="#fff" />
      <path d="M196 80 l62 -44 l62 44z" fill="#ff6b4a" />
      <rect x="248" y="112" width="22" height="36" fill="#12355b" />
      <rect x="218" y="94" width="20" height="18" fill="#9fd3e6" stroke="#12355b" strokeWidth="3" />
      <rect x="280" y="94" width="20" height="18" fill="#9fd3e6" stroke="#12355b" strokeWidth="3" />
      <rect x="60" y="112" width="4" height="36" fill="#12355b" />
      <path d="M64 112 l24 9 l-24 9z" fill="#ff6b4a" />
    </svg>
  );
}

function Icon({ tab }: { tab: Tab }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[tab]}
    </svg>
  );
}

export default function GuestView(props: { name: string; guide: Guide; lang: Lang; langs: Lang[]; slug: string }) {
  const { name, guide: g, lang, langs, slug } = props;
  const ui = UI[lang];
  const [tab, setTab] = useState<Tab>("home");
  const [copied, setCopied] = useState(false);
  const usedCats = TIP_CATEGORIES.filter((c) => g.tips.some((t) => t.category === c));
  const [cat, setCat] = useState<TipCategory | undefined>(usedCats[0]);
  const [done, setDone] = useState<Record<string, boolean>>({});

  const go = (t: Tab) => {
    setTab(t);
    window.scrollTo(0, 0);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(g.wifi.password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const nDone = g.checkout.checklist.filter((c) => done[c.id]).length;
  const empty = <p className="muted">{ui.empty}</p>;

  return (
    <div className="guest" lang={lang}>
      {tab === "home" && (
        <header className="hero">
          {langs.length > 1 && (
            <nav className="langs" aria-label={ui.language}>
              {langs.map((l) => (
                <a key={l} href={`/g/${slug}?lang=${l}`} aria-current={l === lang} hrefLang={l} lang={l}>
                  {l.toUpperCase()}
                </a>
              ))}
            </nav>
          )}
          <div>
            <p style={{ opacity: 0.85 }}>{ui.welcome}</p>
            <h1>{name}</h1>
          </div>
          <Scene />
        </header>
      )}

      <main className="guest-main">
        {tab === "home" && (
          <>
            {g.welcome.intro && <p className="muted">{g.welcome.intro}</p>}
            <div className="tiles">
              {g.wifi.ssid && (
                <button className="tile" style={{ background: "var(--navy)", color: "#fff" }} onClick={() => go("wifi")}>
                  <span className="k">{ui.wifi}</span>
                  <span className="v">{g.wifi.ssid}</span>
                </button>
              )}
              {g.checkout.time && (
                <button className="tile" style={{ background: "var(--coral)", color: "var(--ink)" }} onClick={() => go("checkout")}>
                  <span className="k">{ui.checkout}</span>
                  <span className="v">{ui.checkoutBy(g.checkout.time)}</span>
                </button>
              )}
            </div>
            <div className="tiles">
              <button className="tile" style={{ background: "var(--sky)", color: "var(--ink)" }} onClick={() => go("rules")}>
                <span className="k">{ui.nav.rules}</span>
                <span className="v">{ui.rules} →</span>
              </button>
              <button className="tile" style={{ background: "var(--sky)", color: "var(--ink)" }} onClick={() => go("trash")}>
                <span className="k">{ui.nav.trash}</span>
                <span className="v">{ui.trash} →</span>
              </button>
            </div>
            {(g.welcome.hostName || g.welcome.phone) && (
              <div className="entry">
                <span className="muted small">{ui.hosts}</span>
                <span style={{ fontWeight: 600 }}>{g.welcome.hostName}</span>
                {g.welcome.phone && (
                  <span>
                    <a href={`tel:${g.welcome.phone.replace(/[^\d+]/g, "")}`}>{g.welcome.phone}</a>
                    {g.welcome.hours && <span className="muted"> · {g.welcome.hours}</span>}
                  </span>
                )}
              </div>
            )}
            <nav className="guest-legal" aria-label="Rechtliches">
              <a href="/impressum">Impressum</a>
              <a href="/datenschutz">Datenschutz</a>
              <a href="/melden">Inhalt melden</a>
            </nav>
          </>
        )}

        {tab === "wifi" && (
          <>
            <h2>{ui.wifi}</h2>
            {g.wifi.ssid ? (
              <div className="wifi-card">
                <div>
                  <div className="small" style={{ opacity: 0.8 }}>{ui.network}</div>
                  <div className="v">{g.wifi.ssid}</div>
                </div>
                {g.wifi.password && (
                  <>
                    <div>
                      <div className="small" style={{ opacity: 0.8 }}>{ui.password}</div>
                      <div className="v">{g.wifi.password}</div>
                    </div>
                    <button className="btn btn-primary" onClick={copy}>{copied ? ui.copied : ui.copy}</button>
                  </>
                )}
              </div>
            ) : (
              empty
            )}
            {g.wifi.notes.map((n) => (
              <div className="entry" key={n.id}>
                <span style={{ fontWeight: 600 }}>{n.title}</span>
                <span className="muted small">{n.text}</span>
              </div>
            ))}
          </>
        )}

        {tab === "rules" && (
          <>
            <h2>{ui.rules}</h2>
            {g.rules.length === 0 && empty}
            {g.rules.map((r, i) => (
              <div className="rule" key={r.id}>
                <span className="num">{i + 1}</span>
                <div>
                  <div style={{ fontWeight: 600 }}>{r.title}</div>
                  <div className="muted small">{r.text}</div>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === "trash" && (
          <>
            <h2>{ui.trash}</h2>
            {g.trash.location && (
              <div className="wifi-card" style={{ gap: 4, padding: 16 }}>
                <span className="small" style={{ opacity: 0.85 }}>{ui.binsWhere}</span>
                <span style={{ fontWeight: 600 }}>{g.trash.location}</span>
              </div>
            )}
            {g.trash.bins.length === 0 && empty}
            {g.trash.bins.map((b) => (
              <div className="entry bin" key={b.id} style={{ flexDirection: "row" }}>
                <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true" style={{ flex: "none" }}>
                  <rect x="3" y="8" width="28" height="30" rx="4" fill={BIN_COLORS[b.color]} stroke="#14213d" strokeWidth="2" />
                  <rect x="1" y="3" width="32" height="7" rx="2" fill={BIN_COLORS[b.color]} stroke="#14213d" strokeWidth="2" />
                </svg>
                <div style={{ flex: 1 }}>
                  <div className="head">
                    <span>{b.name}</span>
                    {b.pickup && <span className="tag">{b.pickup}</span>}
                  </div>
                  <div className="muted small">{b.what}</div>
                </div>
              </div>
            ))}
            {g.trash.note && <div className="notice">{g.trash.note}</div>}
          </>
        )}

        {tab === "tips" && (
          <>
            <h2>{ui.tips}</h2>
            {usedCats.length > 1 && (
              <div className="chips">
                {usedCats.map((c) => (
                  <button key={c} className="chip" aria-pressed={c === cat} onClick={() => setCat(c)}>
                    {ui.categories[c]}
                  </button>
                ))}
              </div>
            )}
            {g.tips.length === 0 && empty}
            {g.tips
              .filter((t) => usedCats.length < 2 || t.category === cat)
              .map((t) => (
                <div className="entry" key={t.id}>
                  <div className="head">
                    <span>{t.name}</span>
                    {t.distance && <span className="tag">{t.distance}</span>}
                  </div>
                  <span className="muted small">{t.text}</span>
                </div>
              ))}
          </>
        )}

        {tab === "checkout" && (
          <>
            <h2>{ui.checkout}{g.checkout.time ? `: ${ui.checkoutBy(g.checkout.time)}` : ""}</h2>
            {g.checkout.intro && <p className="muted">{g.checkout.intro}</p>}
            {g.checkout.checklist.map((c) => (
              <button key={c.id} className="check" aria-pressed={!!done[c.id]} onClick={() => setDone({ ...done, [c.id]: !done[c.id] })}>
                <span className="box">{done[c.id] ? "✓" : ""}</span>
                <span className="label">{c.text}</span>
              </button>
            ))}
            {g.checkout.checklist.length > 0 && (
              <div className="wifi-card" style={{ padding: 16, fontWeight: 600 }} aria-live="polite">
                {nDone === g.checkout.checklist.length ? ui.allDone : ui.progress(nDone, g.checkout.checklist.length)}
              </div>
            )}
          </>
        )}
      </main>

      <nav className="tabbar" aria-label={ui.nav.home}>
        <div className="tabbar-inner">
          {(Object.keys(ICONS) as Tab[]).map((t) => (
            <button key={t} className="tab" aria-current={tab === t ? "page" : undefined} onClick={() => go(t)}>
              <Icon tab={t} />
              {ui.nav[t]}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
