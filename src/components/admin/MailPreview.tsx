"use client";

import { useState } from "react";
import { Modal } from "@/components/admin/AdminUi";
import { useAction } from "@/components/admin/Toast";
import { adminPost } from "@/lib/admin-api";

type Request =
  | { kind: "mail"; subject: string; body: string; tone?: string; type?: string; locale?: string }
  | { kind: "news"; newsId: string; locale?: string };

/** Tlačítko Náhled: otevře okno s e-mailem přesně tak, jak ho uvidí příjemce. */
export function MailPreviewButton({ request, disabled, className = "btn-secondary" }: { request: Request; disabled?: boolean; className?: string }) {
  const { run, busy } = useAction();
  const [preview, setPreview] = useState<{ subject: string; html: string } | null>(null);
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");

  async function open() {
    await run(async () => setPreview(await adminPost<{ subject: string; html: string }>("mail-preview", request)));
  }

  return (
    <>
      <button type="button" onClick={open} disabled={disabled || busy} className={`${className} disabled:opacity-50`}>
        {busy ? "Připravuji náhled…" : "Náhled e-mailu"}
      </button>
      {preview && (
        <Modal title="Náhled e-mailu" onClose={() => setPreview(null)}>
          <div className="space-y-3">
            <p className="text-wood-dark">
              Předmět: <strong className="text-ink">{preview.subject || "(bez předmětu)"}</strong>
            </p>
            <div role="group" aria-label="Šířka náhledu" className="inline-flex overflow-hidden rounded-md ring-1 ring-wood-light">
              {(["desktop", "mobile"] as const).map((w) => (
                <button key={w} type="button" aria-pressed={width === w} onClick={() => setWidth(w)} className={`px-4 py-1.5 ${width === w ? "bg-wood-deep text-cream" : ""}`}>
                  {w === "desktop" ? "Počítač" : "Mobil"}
                </button>
              ))}
            </div>
            <iframe
              title="Náhled e-mailu"
              srcDoc={preview.html}
              sandbox=""
              className="mx-auto block h-[70dvh] rounded-md border border-wood-light bg-white transition-[width]"
              style={{ width: width === "desktop" ? "100%" : 375 }}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
