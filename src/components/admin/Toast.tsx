"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { errorText } from "@/lib/admin-api";

type Tone = "ok" | "error";
const ToastContext = createContext<(text: string, tone?: Tone) => void>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; text: string; tone: Tone } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((text: string, tone: Tone = "ok") => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text, tone });
    timer.current = setTimeout(() => setToast(null), tone === "ok" ? 4000 : 9000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* popover: hláška musí být vidět i nad otevřeným dialogem */}
      <div role="status" aria-live="polite">
        {toast && (
          <div
            key={toast.id}
            popover="manual"
            ref={(el) => el?.showPopover?.()}
            className={`rise-in fixed inset-x-4 bottom-24 top-auto m-0 mx-auto w-auto max-w-lg rounded-md border-0 px-5 py-4 text-cream shadow-xl lg:bottom-8 ${
              toast.tone === "ok" ? "bg-forest" : "bg-brick"
            }`}
          >
            <button type="button" onClick={() => setToast(null)} className="block w-full cursor-pointer text-left font-semibold">
              {toast.text}
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

/** Spustí akci, zablokuje tlačítka a řekne, jak dopadla. Vrací, jestli se povedla. */
export function useAction() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async (action: () => Promise<unknown>, done?: string) => {
      setBusy(true);
      try {
        const result = (await action()) as { mailed?: boolean | null } | undefined;
        if (result?.mailed === false) toast("Uloženo, ale e-mail hostovi neodešel. Zkuste ho poslat znovu.", "error");
        else if (done) toast(result?.mailed ? `${done} E-mail odešel.` : done);
        return true;
      } catch (error) {
        console.warn(error);
        toast(errorText(error), "error");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [toast]
  );

  return { run, busy };
}
