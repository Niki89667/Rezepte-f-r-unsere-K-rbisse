"use client";

import { useEffect, useState } from "react";
import {
  BIN_COLORS,
  collectTexts,
  LANG_NAMES,
  newId,
  TARGET_LANGS,
  TIP_CATEGORIES,
  translationStatus,
  type Bin,
  type BinColor,
  type Tip,
  type Guide,
  type TargetLang,
  type TranslationStore,
} from "@/lib/guide";
import { UI } from "@/lib/ui-text";
import { correctTranslation, deleteProperty, saveProperty, translateProperty } from "../actions";

type Section = "welcome" | "wifi" | "rules" | "trash" | "tips" | "checkout" | "langs";
const SECTIONS: { id: Section; label: string }[] = [
  { id: "welcome", label: "Start & Kontakt" },
  { id: "wifi", label: "WLAN & Technik" },
  { id: "rules", label: "Hausregeln" },
  { id: "trash", label: "Müll" },
  { id: "tips", label: "Tipps" },
  { id: "checkout", label: "Abreise" },
  { id: "langs", label: "Sprachen" },
];
const BIN_NAMES: Record<BinColor, string> = {
  yellow: "Gelb", blue: "Blau", brown: "Braun", grey: "Grau", green: "Grün", black: "Schwarz", white: "Weiß",
};

type Props = {
  id: string;
  initialName: string;
  initialGuide: Guide;
  initialLangs: TargetLang[];
  initialStore: TranslationStore;
  guestUrl: string;
};

/** Bearbeitbare Liste mit Hinzufügen, Entfernen und Verschieben. */
function ListEditor<T extends { id: string }>(props: {
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  addLabel: string;
  render: (item: T, set: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  const { items, onChange, make, addLabel, render } = props;
  const move = (i: number, d: number) => {
    const next = [...items];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  return (
    <div className="stack">
      {items.map((item, i) => (
        <div className="item" key={item.id}>
          {render(item, (patch) => onChange(items.map((x) => (x.id === item.id ? { ...x, ...patch } : x))))}
          <div className="item-tools">
            <button type="button" className="btn btn-ghost btn-icon" aria-label="Nach oben" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button type="button" className="btn btn-ghost btn-icon" aria-label="Nach unten" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button type="button" className="btn btn-danger" onClick={() => onChange(items.filter((x) => x.id !== item.id))}>Entfernen</button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost" style={{ alignSelf: "flex-start" }} onClick={() => onChange([...items, make()])}>
        + {addLabel}
      </button>
    </div>
  );
}

function Field(props: { id: string; label: string; value: string; onChange: (v: string) => void; long?: boolean; hint?: string; type?: string }) {
  return (
    <div className="field">
      <label htmlFor={props.id}>{props.label}</label>
      {props.long ? (
        <textarea id={props.id} rows={3} value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      ) : (
        <input id={props.id} type={props.type ?? "text"} value={props.value} onChange={(e) => props.onChange(e.target.value)} />
      )}
      {props.hint && <span className="muted small">{props.hint}</span>}
    </div>
  );
}

export default function Editor(props: Props) {
  const [section, setSection] = useState<Section>("welcome");
  const [name, setName] = useState(props.initialName);
  const [g, setG] = useState<Guide>(props.initialGuide);
  const [langs, setLangs] = useState<TargetLang[]>(props.initialLangs);
  const [store, setStore] = useState<TranslationStore>(props.initialStore);
  const [saved, setSaved] = useState<Guide>(props.initialGuide);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [fixLang, setFixLang] = useState<TargetLang>(props.initialLangs[0] ?? "en");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Warnung beim Verlassen mit ungespeicherten Änderungen.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const markDirty = () => {
    setDirty(true);
    setMsg(null);
  };
  const update = (fn: (draft: Guide) => Guide) => {
    setG(fn);
    markDirty();
  };
  const set = <K extends keyof Guide>(key: K, value: Guide[K]) => update((d) => ({ ...d, [key]: value }));

  async function save() {
    setBusy(true);
    const res = await saveProperty(props.id, name, g, langs);
    setBusy(false);
    setMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      setDirty(false);
      setSaved(g);
    }
    return res.ok;
  }

  async function translate() {
    if (dirty && !(await save())) return;
    setBusy(true);
    setMsg({ ok: true, text: "Übersetze …" });
    const res = await translateProperty(props.id);
    setBusy(false);
    setMsg({ ok: res.ok, text: res.message });
    if (res.ok && res.translations) setStore(res.translations as TranslationStore);
  }

  async function correct(path: string, text: string) {
    const res = await correctTranslation(props.id, fixLang, path, text);
    if (res.ok && res.translations) setStore(res.translations as TranslationStore);
    setMsg({ ok: res.ok, text: res.message });
  }

  const fixTexts = collectTexts(saved);

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="field" style={{ flex: "1 1 260px" }}>
          <label htmlFor="pname">Name der Wohnung</label>
          <input id="pname" value={name} maxLength={100} onChange={(e) => { setName(e.target.value); markDirty(); }} />
        </div>
        <div className="row">
          <a className="btn btn-ghost" href={props.guestUrl} target="_blank" rel="noreferrer">Gästeansicht öffnen</a>
          <a className="btn btn-ghost" href={`/dashboard/${props.id}/qr`}>QR-Code drucken</a>
        </div>
      </div>

      <div className="editor">
        <nav aria-label="Bereiche">
          {SECTIONS.map((s) => (
            <button key={s.id} type="button" aria-current={section === s.id} onClick={() => setSection(s.id)}>
              {s.label}
            </button>
          ))}
        </nav>

        <main>
          {section === "welcome" && (
            <section className="card stack">
              <h2>Start & Kontakt</h2>
              <Field id="intro" label="Begrüßung" long value={g.welcome.intro} onChange={(v) => set("welcome", { ...g.welcome, intro: v })} />
              <div className="grid2">
                <Field id="host" label="Name der Gastgeber" value={g.welcome.hostName} onChange={(v) => set("welcome", { ...g.welcome, hostName: v })} />
                <Field id="phone" label="Telefon" type="tel" value={g.welcome.phone} onChange={(v) => set("welcome", { ...g.welcome, phone: v })} />
              </div>
              <Field id="hours" label="Erreichbar" hint="z. B. täglich 8–20 Uhr" value={g.welcome.hours} onChange={(v) => set("welcome", { ...g.welcome, hours: v })} />
            </section>
          )}

          {section === "wifi" && (
            <section className="card stack">
              <h2>WLAN & Technik</h2>
              <div className="grid2">
                <Field id="ssid" label="Netzwerkname" value={g.wifi.ssid} onChange={(v) => set("wifi", { ...g.wifi, ssid: v })} />
                <Field id="pw" label="WLAN-Passwort" value={g.wifi.password} onChange={(v) => set("wifi", { ...g.wifi, password: v })} />
              </div>
              <p className="muted small">Netzwerkname und Passwort werden nie übersetzt.</p>
              <h3>Hinweise zu Geräten</h3>
              <ListEditor
                items={g.wifi.notes}
                onChange={(notes) => set("wifi", { ...g.wifi, notes })}
                make={() => ({ id: newId(), title: "", text: "" })}
                addLabel="Hinweis"
                render={(n, upd) => (
                  <>
                    <Field id={`wn-t-${n.id}`} label="Gerät" hint="z. B. Fernseher, Kaffeemaschine" value={n.title} onChange={(v) => upd({ title: v })} />
                    <Field id={`wn-x-${n.id}`} label="Hinweis" long value={n.text} onChange={(v) => upd({ text: v })} />
                  </>
                )}
              />
            </section>
          )}

          {section === "rules" && (
            <section className="card stack">
              <h2>Hausregeln</h2>
              <ListEditor
                items={g.rules}
                onChange={(rules) => set("rules", rules)}
                make={() => ({ id: newId(), title: "", text: "" })}
                addLabel="Regel"
                render={(r, upd) => (
                  <>
                    <Field id={`r-t-${r.id}`} label="Überschrift" value={r.title} onChange={(v) => upd({ title: v })} />
                    <Field id={`r-x-${r.id}`} label="Text" long value={r.text} onChange={(v) => upd({ text: v })} />
                  </>
                )}
              />
            </section>
          )}

          {section === "trash" && (
            <section className="card stack">
              <h2>Müll & Recycling</h2>
              <Field id="tloc" label="Standort der Tonnen" hint="z. B. Am Hof links neben dem Schuppen" value={g.trash.location} onChange={(v) => set("trash", { ...g.trash, location: v })} />
              <ListEditor
                items={g.trash.bins}
                onChange={(bins) => set("trash", { ...g.trash, bins })}
                make={(): Bin => ({ id: newId(), color: "grey", name: "", what: "", pickup: "" })}
                addLabel="Tonne"
                render={(b, upd) => (
                  <>
                    <div className="grid2">
                      <div className="field">
                        <label htmlFor={`b-c-${b.id}`}>Farbe</label>
                        <div className="row" style={{ flexWrap: "nowrap" }}>
                          <span aria-hidden="true" style={{ flex: "none", width: 30, height: 30, borderRadius: 6, border: "2px solid var(--ink)", background: BIN_COLORS[b.color] }} />
                          <select id={`b-c-${b.id}`} value={b.color} onChange={(e) => upd({ color: e.target.value as BinColor })}>
                            {(Object.keys(BIN_COLORS) as BinColor[]).map((c) => (
                              <option key={c} value={c}>{BIN_NAMES[c]}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <Field id={`b-n-${b.id}`} label="Name" value={b.name} onChange={(v) => upd({ name: v })} />
                    </div>
                    <Field id={`b-w-${b.id}`} label="Was gehört hinein" value={b.what} onChange={(v) => upd({ what: v })} />
                    <Field id={`b-p-${b.id}`} label="Abholung" hint="z. B. Do, alle 14 Tage" value={b.pickup} onChange={(v) => upd({ pickup: v })} />
                  </>
                )}
              />
              <Field id="tnote" label="Hinweis für Gäste" long hint="z. B. Pfand, volle Tonnen, Sperrmüll" value={g.trash.note} onChange={(v) => set("trash", { ...g.trash, note: v })} />
            </section>
          )}

          {section === "tips" && (
            <section className="card stack">
              <h2>Tipps in der Umgebung</h2>
              <p className="muted small">Namen von Orten bleiben, wie sie sind. Nur die Beschreibung wird übersetzt.</p>
              <ListEditor
                items={g.tips}
                onChange={(tips) => set("tips", tips)}
                make={(): Tip => ({ id: newId(), category: "food", name: "", distance: "", text: "" })}
                addLabel="Tipp"
                render={(t, upd) => (
                  <>
                    <div className="grid2">
                      <div className="field">
                        <label htmlFor={`t-c-${t.id}`}>Kategorie</label>
                        <select id={`t-c-${t.id}`} value={t.category} onChange={(e) => upd({ category: e.target.value as Guide["tips"][number]["category"] })}>
                          {TIP_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{UI.de.categories[c]}</option>
                          ))}
                        </select>
                      </div>
                      <Field id={`t-d-${t.id}`} label="Entfernung" hint="z. B. 400 m" value={t.distance} onChange={(v) => upd({ distance: v })} />
                    </div>
                    <Field id={`t-n-${t.id}`} label="Name" value={t.name} onChange={(v) => upd({ name: v })} />
                    <Field id={`t-x-${t.id}`} label="Beschreibung" long value={t.text} onChange={(v) => upd({ text: v })} />
                  </>
                )}
              />
            </section>
          )}

          {section === "checkout" && (
            <section className="card stack">
              <h2>Abreise</h2>
              <div className="grid2">
                <Field id="ctime" label="Abreise bis (Uhrzeit)" hint="z. B. 10:00" value={g.checkout.time} onChange={(v) => set("checkout", { ...g.checkout, time: v })} />
              </div>
              <Field id="cintro" label="Einleitung" long value={g.checkout.intro} onChange={(v) => set("checkout", { ...g.checkout, intro: v })} />
              <h3>Checkliste</h3>
              <ListEditor
                items={g.checkout.checklist}
                onChange={(checklist) => set("checkout", { ...g.checkout, checklist })}
                make={() => ({ id: newId(), text: "" })}
                addLabel="Punkt"
                render={(c, upd) => <Field id={`c-${c.id}`} label="Aufgabe" value={c.text} onChange={(v) => upd({ text: v })} />}
              />
            </section>
          )}

          {section === "langs" && (
            <section className="card stack">
              <h2>Sprachen</h2>
              <p className="muted">
                Ihr schreibt auf Deutsch. Gäste sehen die Mappe automatisch in der Sprache ihres Handys und können oben umschalten.
              </p>
              <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="small" style={{ fontWeight: 600, marginBottom: 6 }}>Angebotene Sprachen</legend>
                {TARGET_LANGS.map((l) => {
                  const st = translationStatus(saved, store, l);
                  const on = langs.includes(l);
                  return (
                    <div key={l} className="row" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
                      <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 500, fontSize: 16, minHeight: 44 }}>
                        <input
                          type="checkbox"
                          style={{ width: 22, height: 22 }}
                          checked={on}
                          onChange={() => { setLangs(on ? langs.filter((x) => x !== l) : [...langs, l]); markDirty(); }}
                        />
                        {LANG_NAMES[l]}
                      </label>
                      {on && (
                        <span className={st.pending ? "status-warn" : "status-ok"}>
                          {st.pending ? `${st.pending} von ${st.total} Texten offen` : "Aktuell"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </fieldset>
              <button type="button" className="btn btn-dark" style={{ alignSelf: "flex-start" }} disabled={busy || langs.length === 0} onClick={translate}>
                {dirty ? "Speichern und übersetzen" : "Jetzt übersetzen"}
              </button>

              {langs.length > 0 && (
                <>
                  <h3 style={{ marginTop: 10 }}>Übersetzungen korrigieren</h3>
                  {dirty ? (
                    <p className="notice">Bitte erst speichern, dann könnt ihr hier korrigieren.</p>
                  ) : (
                    <>
                      <div className="field" style={{ maxWidth: 260 }}>
                        <label htmlFor="fixlang">Sprache</label>
                        <select id="fixlang" value={fixLang} onChange={(e) => setFixLang(e.target.value as TargetLang)}>
                          {langs.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}
                        </select>
                      </div>
                      <p className="muted small">Korrekturen bleiben erhalten, bis ihr den deutschen Text ändert. Gespeichert wird beim Verlassen des Feldes.</p>
                      {Object.entries(fixTexts).map(([path, src]) => {
                        const e = store[fixLang]?.[path];
                        const current = e && e.src === src ? e.text : "";
                        return (
                          <div key={`${fixLang}-${path}`} className="item">
                            <span className="muted small">{src}</span>
                            <textarea
                              aria-label={`Übersetzung (${LANG_NAMES[fixLang]}) von: ${src}`}
                              rows={2}
                              defaultValue={current}
                              placeholder="Noch nicht übersetzt"
                              onBlur={(ev) => { const v = ev.target.value.trim(); if (v && v !== current) correct(path, v); }}
                            />
                            {e?.manual && e.src === src && <span className="small status-ok">Von Hand korrigiert</span>}
                          </div>
                        );
                      })}
                    </>
                  )}
                </>
              )}
            </section>
          )}

          <div className="savebar">
            {msg && <span role="status" className={msg.ok ? "status-ok" : "status-warn"}>{msg.text}</span>}
            {!msg && dirty && <span className="muted">Ungespeicherte Änderungen</span>}
            <button type="button" className="btn btn-primary" disabled={busy || !dirty} onClick={save}>Speichern</button>
          </div>

          <div className="card stack" style={{ borderColor: "#fecaca" }}>
            <h3>Wohnung löschen</h3>
            {confirmDelete ? (
              <div className="row">
                <span>Wirklich löschen? Der QR-Code funktioniert danach nicht mehr.</span>
                <button type="button" className="btn btn-danger" onClick={() => deleteProperty(props.id)}>Ja, löschen</button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>Abbrechen</button>
              </div>
            ) : (
              <button type="button" className="btn btn-danger" style={{ alignSelf: "flex-start" }} onClick={() => setConfirmDelete(true)}>Löschen …</button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
