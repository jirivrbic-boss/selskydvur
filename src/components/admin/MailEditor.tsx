"use client";

import { useState, type ReactNode } from "react";
import { adminPost } from "@/lib/admin-api";
import { useAction } from "@/components/admin/Toast";
import { Field } from "@/components/admin/AdminUi";

export interface MailText {
  subject: string;
  body: string;
}

const suggestions = ["Zkrátit", "Přátelštěji", "Formálněji"];

/** Úprava e-mailu před odesláním, ručně nebo pokynem pro AI. */
export function MailEditor({ value, onChange, children }: {
  value: MailText;
  onChange: (value: MailText) => void;
  children?: ReactNode;
}) {
  const { run, busy } = useAction();
  const [instruction, setInstruction] = useState("");

  async function rewrite(text: string) {
    if (!text.trim() || !value.body.trim()) return;
    const ok = await run(async () => {
      const { body } = await adminPost<{ body: string }>("ai", { task: "rewrite", body: value.body, instruction: text });
      onChange({ ...value, body });
    });
    if (ok) setInstruction("");
  }

  return (
    <div className="space-y-4">
      <Field label="Předmět">
        <input value={value.subject} maxLength={200} onChange={(e) => onChange({ ...value, subject: e.target.value })} className="field-input" />
      </Field>
      <Field label="Text e-mailu">
        <textarea
          value={value.body}
          maxLength={10000}
          rows={Math.min(18, Math.max(8, value.body.split("\n").length + 3))}
          disabled={busy}
          onChange={(e) => onChange({ ...value, body: e.target.value })}
          className={`field-input ${busy ? "animate-pulse" : ""}`}
        />
      </Field>
      <div className="rounded-md bg-paper p-3">
        <div className="flex flex-wrap gap-2">
          {suggestions.map((text) => (
            <button key={text} type="button" disabled={busy} onClick={() => rewrite(text)} className="chip px-3 py-1.5 text-[0.95rem] disabled:opacity-50">
              {text}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), rewrite(instruction))}
            aria-label="Pokyn pro AI"
            placeholder="Pokyn pro AI: nabídni i polopenzi…"
            className="field-input"
          />
          <button type="button" disabled={busy || !instruction.trim()} onClick={() => rewrite(instruction)} className="btn-secondary btn-small disabled:opacity-50">
            {busy ? "Píše…" : "Upravit"}
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
