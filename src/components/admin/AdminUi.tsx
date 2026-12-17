"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { LoadState } from "@/lib/use-firestore";
import type { Permission, ReservationStatus } from "@/types/firestore";

const statuses: Record<ReservationStatus, [string, string]> = {
  pending: ["Čeká na schválení", "bg-ochre text-wood-deep"],
  offered: ["Čeká na hosta", "bg-ochre-light text-wood-deep"],
  confirmed: ["Potvrzeno", "bg-forest text-cream"],
  completed: ["Dokončeno", "bg-paper-dark text-wood-deep"],
  cancelled: ["Zrušeno", "bg-brick/10 text-brick"],
};

export function StatusBadge({ status }: { status: ReservationStatus }) {
  const [text, style] = statuses[status] ?? [status, "bg-paper-dark"];
  return <Badge className={style}>{text}</Badge>;
}

export function Badge({ children, className = "bg-paper-dark text-wood-deep" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-flex shrink-0 rounded px-2.5 py-1 text-sm font-semibold leading-none ${className}`}>{children}</span>;
}

export function PageTitle({ children, hint, action }: { children: ReactNode; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4 pr-14">
      <div>
        <h1 className="text-3xl font-semibold md:text-4xl">{children}</h1>
        {hint && <p className="mt-2 max-w-[65ch] text-wood-dark">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

/** Načítání, chyba a prázdný seznam na jednom místě, aby se chyba nikdy netvářila jako prázdno. */
export function ListState({ state, isEmpty = false, emptyText, children }: {
  state: LoadState;
  isEmpty?: boolean;
  emptyText?: ReactNode;
  children: ReactNode;
}) {
  if (state === "loading") return <p role="status" className="animate-pulse text-wood-dark">Načítám…</p>;
  if (state === "error") {
    return (
      <div role="alert" className="rounded-md border border-brick bg-cream p-5">
        <p className="font-semibold text-brick">Data se nepodařilo načíst.</p>
        <p className="mt-1 text-wood-dark">
          Zkontrolujte připojení. Když to trvá, nejsou nejspíš zveřejněná nová pravidla databáze (návod NASTAVENI.md).
        </p>
        <button type="button" onClick={() => window.location.reload()} className="btn-secondary btn-small mt-4">
          Zkusit znovu
        </button>
      </div>
    );
  }
  if (isEmpty) return <p className="text-wood-dark">{emptyText}</p>;
  return <>{children}</>;
}

export function Spinner() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper">
      <div role="status" aria-label="Načítám" className="h-10 w-10 animate-spin rounded-full border-4 border-wood-light border-t-brick" />
    </div>
  );
}

/** Stránka jen pro správce s daným oprávněním. Skutečnou ochranu dělají pravidla databáze a server. */
export function Need({ permission, children }: { permission: Permission | "owner"; children: ReactNode }) {
  const { can, isOwner } = useAuth();
  if (permission === "owner" ? isOwner : can(permission)) return <>{children}</>;
  return <p className="text-lg">Do této části nemáte přístup. Přidělit ho může hlavní administrátor v části Správci.</p>;
}

/** Nativní dialog: sám hlídá fokus, Escape i pozadí. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={(e) => e.target === e.currentTarget && onClose()}
      aria-label={title}
      className="m-auto max-h-[100dvh] w-full max-w-3xl overflow-y-auto bg-cream text-ink backdrop:bg-wood-deep/60 max-sm:h-[100dvh] max-sm:max-w-none sm:max-h-[90dvh] sm:rounded-lg"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-wood-light/60 bg-cream px-5 py-4">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Zavřít" className="-mr-2 h-11 w-11 cursor-pointer text-3xl leading-none">
          ×
        </button>
      </div>
      <div className="px-5 py-5">{children}</div>
    </dialog>
  );
}

/** Mazání na dvě klepnutí, první jen změní popisek. */
export function ConfirmButton({ children, question, onConfirm, disabled }: {
  children: ReactNode;
  question: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (!asking) return;
    const timer = setTimeout(() => setAsking(false), 5000);
    return () => clearTimeout(timer);
  }, [asking]);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => (asking ? (setAsking(false), onConfirm()) : setAsking(true))}
      className={asking ? "btn-primary btn-small" : "btn-delete"}
    >
      {asking ? question : children}
    </button>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-wood-dark">{hint}</span>}
    </label>
  );
}

export function Tabs<T extends string>({ value, options, onChange, label }: {
  value: T;
  options: readonly (readonly [T, string, number?])[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
      {options.map(([id, text, count]) => (
        <button key={id} type="button" onClick={() => onChange(id)} aria-pressed={value === id} className="chip shrink-0">
          {text}
          {count ? <span className="ml-2 rounded bg-brick px-1.5 py-0.5 text-sm text-cream">{count}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-wood-light transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-cream after:transition-transform peer-checked:bg-forest peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brick"
      />
      <span>{children}</span>
    </label>
  );
}

/** Lišta u spodního okraje, dokud jsou na stránce neuložené změny. */
export function SaveBar({ show, busy, onSave, onDiscard, children }: {
  show: boolean;
  busy: boolean;
  onSave: () => void;
  onDiscard: () => void;
  children?: ReactNode;
}) {
  useEffect(() => {
    if (!show) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [show]);

  if (!show) return null;
  return (
    <div className="rise-in sticky bottom-20 z-20 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border-2 border-wood-deep bg-ochre-light p-4 shadow-lg lg:bottom-4">
      <p className="flex-1 font-semibold">Máte neuložené změny.</p>
      {children}
      <button type="button" onClick={onDiscard} disabled={busy} className="btn-secondary btn-small">Zahodit</button>
      <button type="button" onClick={onSave} disabled={busy} className="btn-primary btn-small disabled:opacity-60">
        {busy ? "Ukládám…" : "Uložit na web"}
      </button>
    </div>
  );
}
