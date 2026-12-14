"use client";

import { useState, type FormEvent } from "react";
import { Badge, ConfirmButton, Field, ListState, Modal, PageTitle, Toggle } from "@/components/admin/AdminUi";
import { useAction } from "@/components/admin/Toast";
import { useAuth } from "@/contexts/AuthContext";
import { adminPost } from "@/lib/admin-api";
import { useCollection } from "@/lib/use-firestore";
import { permissions, type AppUser, type Permission } from "@/types/firestore";

const names: Record<Permission, string> = {
  reservations: "Rezervace",
  messages: "Zprávy a e-maily",
  faq: "Veřejné dotazy",
  hours: "Provozní doba",
  news: "Aktuality",
  calendar: "Kalendář",
  prices: "Ceníky",
  texts: "Texty webu",
};
type Access = { role: "owner" | "admin"; permissions: Permission[] };

export function AdminsPanel() {
  const { user, resetPassword } = useAuth();
  const { items, state } = useCollection<AppUser & { id: string }>("users");
  const { run, busy } = useAction();
  const [editing, setEditing] = useState<(AppUser & { id: string }) | "new" | null>(null);
  const roleText = (u: AppUser) =>
    u.role === "owner" || (u.role === "admin" && u.uid === user?.uid)
      ? "Hlavní administrátor"
      : u.role === "admin" && u.permissions?.length
        ? "Administrátor"
        : "Bez přístupu";

  return (
    <div>
      <PageTitle hint="Do administrace se dostanou jen lidé na tomto seznamu. Každému zaškrtněte, co smí měnit." action={<button type="button" onClick={() => setEditing("new")} className="btn-primary btn-small">Přidat správce</button>}>
        Správci
      </PageTitle>
      <ListState state={state} isEmpty={items.length === 0} emptyText="Zatím tu nikdo není.">
        <ul className="space-y-3">
          {items.map((raw) => {
            const u = { ...raw, uid: raw.id };
            const me = u.id === user?.uid;
            return (
              <li key={u.id} className="paper-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-xl font-semibold">{u.displayName || u.email}{me && " (vy)"}</h2>
                    <p className="break-all text-wood-dark">{u.email}</p>
                  </div>
                  <Badge className={roleText(u) === "Bez přístupu" ? undefined : "bg-forest text-cream"}>{roleText(u)}</Badge>
                </div>
                {u.role === "admin" && !me && <p className="mt-3">{u.permissions?.map((p) => names[p]).join(", ")}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {!me && <button type="button" onClick={() => setEditing(u)} className="btn-secondary btn-small">Upravit oprávnění</button>}
                  <button type="button" disabled={busy} onClick={() => run(() => resetPassword(u.email), `Odkaz na nové heslo odešel na ${u.email}.`)} className="btn-secondary btn-small">Poslat odkaz na nové heslo</button>
                  {!me && <ConfirmButton disabled={busy} question="Opravdu odebrat i s účtem?" onConfirm={() => run(() => adminPost("users", { action: "delete", uid: u.id }), "Správce je odebraný.")}>Odebrat</ConfirmButton>}
                </div>
              </li>
            );
          })}
        </ul>
      </ListState>
      {editing && <AdminDialog admin={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function AdminDialog({ admin, onClose }: { admin: (AppUser & { id: string }) | null; onClose: () => void }) {
  const { run, busy } = useAction();
  const [access, setAccess] = useState<Access>({
    role: admin?.role === "owner" ? "owner" : "admin",
    permissions: admin ? (admin.permissions ?? []) : ["reservations", "messages", "hours", "news"],
  });
  const [password] = useState(() => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => "abcdefghjkmnpqrstuvwxyz23456789"[n % 31]).join(""));

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    const ok = await run(
      () => adminPost("users", admin ? { action: "update", uid: admin.id, ...access } : { action: "create", ...fd, ...access }),
      admin ? "Oprávnění jsou uložená." : "Správce je přidaný. Předejte mu přihlašovací údaje."
    );
    if (ok) onClose();
  }

  return (
    <Modal title={admin ? `Oprávnění: ${admin.displayName || admin.email}` : "Nový správce"} onClose={onClose}>
      <form onSubmit={save} className="space-y-5">
        {!admin && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Jméno"><input name="displayName" required maxLength={100} autoComplete="off" className="field-input" /></Field>
            <Field label="E-mail"><input name="email" type="email" required autoComplete="off" className="field-input" /></Field>
            <Field label="První heslo" className="sm:col-span-2" hint="Předejte ho osobně. Nový správce si ho pak změní přes Zapomenuté heslo na přihlašovací stránce.">
              <input name="password" required minLength={10} maxLength={200} defaultValue={password} autoComplete="new-password" className="field-input font-semibold" />
            </Field>
          </div>
        )}
        <Toggle checked={access.role === "owner"} onChange={(on) => setAccess({ ...access, role: on ? "owner" : "admin" })}>
          Hlavní administrátor: smí všechno včetně přidávání správců
        </Toggle>
        {access.role === "admin" && (
          <fieldset>
            <legend className="field-label">Co smí měnit</legend>
            <div className="grid sm:grid-cols-2">
              {permissions.map((p) => (
                <Toggle
                  key={p}
                  checked={access.permissions.includes(p)}
                  onChange={(on) => setAccess({ ...access, permissions: on ? [...access.permissions, p] : access.permissions.filter((x) => x !== p) })}
                >
                  {names[p]}
                </Toggle>
              ))}
            </div>
          </fieldset>
        )}
        <button type="submit" disabled={busy} className="btn-primary disabled:opacity-50">{busy ? "Ukládám…" : admin ? "Uložit oprávnění" : "Přidat správce"}</button>
      </form>
    </Modal>
  );
}
