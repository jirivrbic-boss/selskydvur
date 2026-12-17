"use client";

import { useState } from "react";
import { usePathname } from "@/i18n/routing";
import { Modal } from "@/components/admin/AdminUi";
import { helpFor } from "@/components/admin/help";

/** Otazník vpravo nahoře: návod k právě otevřené stránce administrace. */
export function HelpButton({ path }: { path?: string }) {
  const current = usePathname();
  const pathname = path ?? current;
  const [open, setOpen] = useState(false);
  const help = helpFor(pathname);
  if (!help) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Nápověda: ${help.title}`}
        title="Jak tato stránka funguje"
        className="absolute right-5 top-6 z-20 grid h-11 w-11 cursor-pointer place-items-center rounded-full border-2 border-wood-deep bg-cream font-serif text-2xl font-semibold text-wood-deep shadow-sm transition-colors hover:bg-wood-deep hover:text-cream md:right-10 lg:top-9"
      >
        ?
      </button>
      {open && (
        <Modal title={`Nápověda: ${help.title}`} onClose={() => setOpen(false)}>
          <div className="space-y-5">
            <section>
              <h3 className="text-lg font-semibold">K čemu stránka slouží</h3>
              <p className="mt-1">{help.about}</p>
            </section>
            <section>
              <h3 className="text-lg font-semibold">Jak na to</h3>
              <table className="mt-2 w-full border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-wood-deep">
                    <th scope="col" className="w-2/5 py-2 pr-4 font-semibold">Chci…</th>
                    <th scope="col" className="py-2 font-semibold">Udělám</th>
                  </tr>
                </thead>
                <tbody>
                  {help.tasks.map(([want, how]) => (
                    <tr key={want} className="border-b border-paper-dark align-top">
                      <th scope="row" className="py-2.5 pr-4 font-semibold">{want}</th>
                      <td className="py-2.5">{how}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            {help.tip && <p className="rounded-md bg-ochre-light p-3"><strong>Dobré vědět:</strong> {help.tip}</p>}
            <p className="text-sm text-wood-dark">Nevíte si rady? Zavolejte správci webu.</p>
          </div>
        </Modal>
      )}
    </>
  );
}
