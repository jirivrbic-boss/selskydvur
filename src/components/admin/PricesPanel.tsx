"use client";

import { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { ConfirmButton, Field, ListState, Modal, PageTitle, SaveBar, Tabs, Toggle } from "@/components/admin/AdminUi";
import { cleanLocalized, LocalizedFields } from "@/components/admin/LocalizedFields";
import { useAction, useToast } from "@/components/admin/Toast";
import { Link } from "@/i18n/routing";
import { refreshWeb } from "@/lib/admin-api";
import { getFirebaseDb } from "@/lib/firebase";
import { menuSections, type MenuItem, type MenuSection } from "@/lib/menu-data";
import { defaultPension, type Pension, type PriceRow } from "@/lib/pension-data";
import { plain, useDocument } from "@/lib/use-firestore";
import type { Localized } from "@/types/firestore";

export function PricesPanel() {
  const [tab, setTab] = useState<"menu" | "pension">("pension");
  return (
    <div>
      <PageTitle hint="Upravte ceny a dole uložte. Na webu se změní hned.">Ceníky</PageTitle>
      <Tabs label="Ceník" value={tab} onChange={setTab} options={[["pension", "Ubytování"], ["menu", "Jídelní lístek"]]} />
      {/* Oba zůstávají načtené, aby přepnutí nezahodilo rozepsané změny. */}
      <div hidden={tab !== "pension"}><PensionPrices /></div>
      <div hidden={tab !== "menu"}><MenuPrices /></div>
    </div>
  );
}

/** Rozpracovaná kopie dokumentu s nastavením, uloží se až tlačítkem. */
function useDraft<T>(path: string, fallback: T, isValid: (data: T) => boolean) {
  const { data, state } = useDocument<T>(path);
  const { run, busy } = useAction();
  const [draft, setDraft] = useState<T | null>(null);
  const value = draft ?? (data && isValid(data) ? data : fallback);
  const save = async (next: T) => {
    const ok = await run(async () => {
      await setDoc(doc(getFirebaseDb(), path), plain(next) as object);
      await refreshWeb();
    }, "Ceník je na webu.");
    if (ok) setDraft(null);
  };
  return { value, state, busy, changed: draft !== null, set: setDraft, discard: () => setDraft(null), save };
}

function move<T>(list: T[], index: number, by: number) {
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(index + by, 0, item);
  return next;
}

function MoveButtons({ index, count, onMove, name }: { index: number; count: number; onMove: (by: number) => void; name: string }) {
  return (
    <span className="flex">
      <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Posunout nahoru: ${name}`} className="h-11 w-9 cursor-pointer text-xl disabled:opacity-25">↑</button>
      <button type="button" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={`Posunout dolů: ${name}`} className="h-11 w-9 cursor-pointer text-xl disabled:opacity-25">↓</button>
    </span>
  );
}

function PensionPrices() {
  const { value, state, busy, changed, set, discard, save } = useDraft<Pension>("settings/pension", defaultPension, (d) => Boolean(d.rooms?.length));
  const toast = useToast();
  const [editing, setEditing] = useState<{ kind: "prices" | "rooms"; id: string } | null>(null);
  const setPrices = (prices: PriceRow[]) => set({ ...value, prices });
  const row = editing?.kind === "prices" ? value.prices.find((p) => p.id === editing.id) : undefined;
  const room = editing?.kind === "rooms" ? value.rooms.find((r) => r.id === editing.id) : undefined;

  function trySave() {
    if (value.prices.some((p) => !p.label.cs.trim() || !p.price.cs.trim()) || value.rooms.some((r) => !r.name.cs.trim() || r.beds < 1 || r.count < 1)) {
      return toast("Každý řádek potřebuje název a cenu, každý pokoj název, lůžka a počet.", "error");
    }
    void save({
      rooms: value.rooms.map((r) => ({ ...r, name: cleanLocalized(r.name) })),
      prices: value.prices.map((p) => ({ ...p, label: cleanLocalized(p.label), price: cleanLocalized(p.price) })),
    });
  }
  const setRoom = (id: string, change: object) => set({ ...value, rooms: value.rooms.map((r) => (r.id === id ? { ...r, ...change } : r)) });
  const setRow = (id: string, change: object) => setPrices(value.prices.map((p) => (p.id === id ? { ...p, ...change } : p)));

  return (
    <ListState state={state}>
      <h2 className="mb-3 text-2xl font-semibold">Ceny</h2>
      <ul className="space-y-2">
        {value.prices.map((p, i) => (
          <li key={p.id} className="paper-card flex flex-wrap items-center gap-2 p-3">
            <input aria-label="Za co" value={p.label.cs} maxLength={150} onChange={(e) => setRow(p.id, { label: { ...p.label, cs: e.target.value } })} className="field-input min-w-52 flex-1" />
            <input aria-label={`Cena: ${p.label.cs}`} value={p.price.cs} maxLength={40} onChange={(e) => setRow(p.id, { price: { ...p.price, cs: e.target.value } })} className="field-input w-32 font-semibold" />
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditing({ kind: "prices", id: p.id })} className="btn-secondary btn-small">Překlady</button>
              <MoveButtons index={i} count={value.prices.length} name={p.label.cs} onMove={(by) => setPrices(move(value.prices, i, by))} />
              <ConfirmButton question="Smazat?" onConfirm={() => setPrices(value.prices.filter((x) => x.id !== p.id))}>Smazat</ConfirmButton>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setPrices([...value.prices, { id: crypto.randomUUID(), label: { cs: "" }, price: { cs: "" } }])} className="btn-secondary btn-small mt-3">Přidat cenu</button>
      <p className="mt-3 text-wood-dark">
        Cena „od“ na úvodní stránce je samostatný text, změníte ji v <Link href="/admin/texty?hledat=od 850" className="text-link">Textech webu</Link>.
      </p>

      <h2 className="mb-3 mt-10 text-2xl font-semibold">Pokoje</h2>
      <p className="mb-3 max-w-[65ch] text-wood-dark">Podle počtu pokojů se počítá obsazenost v kalendáři a u rezervací.</p>
      <ul className="space-y-2">
        {value.rooms.map((r) => (
          <li key={r.id} className="paper-card flex flex-wrap items-end gap-3 p-3">
            <Field label="Název" className="min-w-52 flex-1"><input value={r.name.cs} maxLength={80} onChange={(e) => setRoom(r.id, { name: { ...r.name, cs: e.target.value } })} className="field-input" /></Field>
            <Field label="Lůžek"><input type="number" inputMode="numeric" min={1} max={20} value={r.beds || ""} onChange={(e) => setRoom(r.id, { beds: Number(e.target.value) })} className="field-input w-24" /></Field>
            <Field label="Počet pokojů"><input type="number" inputMode="numeric" min={1} max={99} value={r.count || ""} onChange={(e) => setRoom(r.id, { count: Number(e.target.value) })} className="field-input w-28" /></Field>
            <button type="button" onClick={() => setEditing({ kind: "rooms", id: r.id })} className="btn-secondary btn-small mb-0.5">Překlady</button>
            {value.rooms.length > 1 && <ConfirmButton question="Smazat i s obsazeností?" onConfirm={() => set({ ...value, rooms: value.rooms.filter((x) => x.id !== r.id) })}>Smazat</ConfirmButton>}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => set({ ...value, rooms: [...value.rooms, { id: crypto.randomUUID(), name: { cs: "" }, beds: 2, count: 1 }] })} className="btn-secondary btn-small mt-3">Přidat druh pokoje</button>

      <SaveBar show={changed} busy={busy} onSave={trySave} onDiscard={discard} />
      {row && (
        <Modal title="Překlady ceny" onClose={() => setEditing(null)}>
          <LocalizedFields fields={[{ key: "label", label: "Za co" }, { key: "price", label: "Cena" }]} value={{ label: row.label, price: row.price }} onChange={(v) => setRow(row.id, v)} />
        </Modal>
      )}
      {room && (
        <Modal title="Překlady pokoje" onClose={() => setEditing(null)}>
          <LocalizedFields fields={[{ key: "name", label: "Název pokoje" }]} value={{ name: room.name }} onChange={(v) => setRoom(room.id, v)} />
        </Modal>
      )}
    </ListState>
  );
}

function MenuPrices() {
  const { value, state, busy, changed, set, discard, save } = useDraft<{ sections: MenuSection[] }>("settings/menu", { sections: menuSections }, (d) => Boolean(d.sections?.length));
  const toast = useToast();
  const [openSection, setOpenSection] = useState<number | null>(0);
  const [editing, setEditing] = useState<{ section: number; item: number } | null>(null);
  const { sections } = value;
  const setSections = (next: MenuSection[]) => set({ sections: next });
  const setSection = (index: number, change: Partial<MenuSection>) => setSections(sections.map((s, i) => (i === index ? { ...s, ...change } : s)));
  const setItem = (s: number, i: number, change: Partial<MenuItem>) =>
    setSection(s, { items: sections[s].items.map((item, j) => (j === i ? { ...item, ...change } : item)) });
  const edited = editing && sections[editing.section]?.items[editing.item];

  function trySave() {
    const bad = sections.find((s) => !s.title.cs.trim() || s.items.some((i) => !i.name.cs.trim() || !(i.price >= 0)));
    if (bad) return toast(`V části „${bad.title.cs || "bez názvu"}“ chybí název nebo cena.`, "error");
    void save({ sections });
  }

  return (
    <ListState state={state}>
      <div className="space-y-3">
        {sections.map((section, s) => {
          const open = openSection === s;
          return (
            <section key={s} className="paper-card p-0">
              <button type="button" aria-expanded={open} onClick={() => setOpenSection(open ? null : s)} className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left">
                <span className="font-serif text-xl font-semibold">{section.title.cs || "Nová část"}</span>
                <span className="text-wood-dark">{section.items.length} {open ? "▴" : "▾"}</span>
              </button>
              {open && (
                <div className="rise-in border-t border-wood-light/60 p-3">
                  <ul className="space-y-2">
                    {section.items.map((item, i) => (
                      <li key={i} className={`flex flex-wrap items-center gap-2 rounded-md bg-paper p-2 ${item.hidden ? "opacity-55" : ""}`}>
                        <input aria-label="Název jídla" value={item.name.cs} maxLength={200} onChange={(e) => setItem(s, i, { name: renamed(item.name, e.target.value) })} className="field-input min-w-52 flex-1" />
                        <span className="flex items-center gap-1.5">
                          <input type="number" inputMode="numeric" min={0} aria-label={`Cena: ${item.name.cs}`} value={Number.isFinite(item.price) ? item.price : ""} onChange={(e) => setItem(s, i, { price: e.target.value === "" ? NaN : Number(e.target.value) })} className="field-input w-24 font-semibold" />
                          Kč
                        </span>
                        <span className="flex items-center gap-2">
                          <button type="button" onClick={() => setEditing({ section: s, item: i })} className="btn-secondary btn-small">Podrobnosti</button>
                          <MoveButtons index={i} count={section.items.length} name={item.name.cs} onMove={(by) => setSection(s, { items: move(section.items, i, by) })} />
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={() => setSection(s, { items: [...section.items, { name: { cs: "" }, price: NaN }] })} className="btn-secondary btn-small">Přidat jídlo</button>
                    <MoveButtons index={s} count={sections.length} name={section.title.cs} onMove={(by) => { setSections(move(sections, s, by)); setOpenSection(s + by); }} />
                    <ConfirmButton question="Smazat celou část i s jídly?" onConfirm={() => { setSections(sections.filter((_, j) => j !== s)); setOpenSection(null); }}>Smazat část</ConfirmButton>
                  </div>
                  <details className="mt-4">
                    <summary className="cursor-pointer font-semibold">Název části a překlady</summary>
                    <div className="mt-3">
                      <LocalizedFields
                        fields={[{ key: "title", label: "Název části" }]}
                        value={{ title: section.title as Localized }}
                        onChange={({ title }) => setSection(s, { title: title as Record<string, string>, subtitle: title.de ? `${title.cs} – ${title.de}` : undefined })}
                      />
                    </div>
                  </details>
                </div>
              )}
            </section>
          );
        })}
      </div>
      <button type="button" onClick={() => { setSections([...sections, { title: { cs: "" }, items: [] }]); setOpenSection(sections.length); }} className="btn-secondary btn-small mt-4">Přidat část lístku</button>
      <SaveBar show={changed} busy={busy} onSave={trySave} onDiscard={discard} />

      {edited && (
        <Modal title="Podrobnosti jídla" onClose={() => setEditing(null)}>
          <ItemDetails
            item={edited}
            onChange={(change) => setItem(editing.section, editing.item, change)}
            onDelete={() => {
              setSection(editing.section, { items: sections[editing.section].items.filter((_, j) => j !== editing.item) });
              setEditing(null);
            }}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}
    </ListState>
  );
}

/** Nepřeložené názvy jsou v ostatních jazycích kopií češtiny, proto se mění s ní. */
function renamed(name: Record<string, string>, cs: string) {
  return Object.fromEntries(Object.entries(name).map(([locale, text]) => [locale, text === name.cs ? cs : text]));
}

function ItemDetails({ item, onChange, onDelete, onClose }: { item: MenuItem; onChange: (change: Partial<MenuItem>) => void; onDelete: () => void; onClose: () => void }) {
  const [allergens, setAllergens] = useState(item.allergens?.join(", ") ?? "");
  return (
    <div className="space-y-5">
      <LocalizedFields fields={[{ key: "name", label: "Název jídla" }]} value={{ name: item.name as Localized }} onChange={({ name }) => onChange({ name: name as Record<string, string> })} />
      <Field label="Německy pod českým názvem" hint="Jako na tištěném lístku, ukazuje se ve všech jazycích.">
        <input value={item.de ?? ""} maxLength={200} onChange={(e) => onChange({ de: e.target.value || undefined })} className="field-input" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Množství"><input value={item.weight ?? ""} maxLength={20} placeholder="150g" onChange={(e) => onChange({ weight: e.target.value || undefined })} className="field-input" /></Field>
        <Field label="Alergeny, čísla s čárkou">
          <input
            value={allergens}
            inputMode="numeric"
            placeholder="1, 3, 7"
            onChange={(e) => {
              setAllergens(e.target.value);
              const numbers = (e.target.value.match(/\d+/g) ?? []).map(Number).filter((n) => n >= 1 && n <= 14);
              onChange({ allergens: numbers.length ? [...new Set(numbers)] : undefined });
            }}
            className="field-input"
          />
        </Field>
      </div>
      <Toggle checked={!item.hidden} onChange={(shown) => onChange({ hidden: shown ? undefined : true })}>{item.hidden ? "Teď není v nabídce" : "Je v nabídce"}</Toggle>
      <div className="flex flex-wrap items-center gap-4 border-t border-wood-light/60 pt-5">
        <button type="button" onClick={onClose} className="btn-primary btn-small">Hotovo</button>
        <ConfirmButton question="Opravdu smazat jídlo?" onConfirm={onDelete}>Smazat jídlo</ConfirmButton>
      </div>
    </div>
  );
}
