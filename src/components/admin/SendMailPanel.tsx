"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Field, PageTitle, Tabs } from "@/components/admin/AdminUi";
import { MailEditor, type MailText } from "@/components/admin/MailEditor";
import { MailPreviewButton } from "@/components/admin/MailPreview";
import { useToast } from "@/components/admin/Toast";
import { localeNames, locales, type Locale } from "@/i18n/config";
import { adminGet, adminPost, errorText } from "@/lib/admin-api";
import { SendError } from "@/lib/post";

const templates = [
  ["universal", "Univerzální (vlastní předmět i text)"],
  ["received", "Rezervace přijata, čeká na potvrzení"],
  ["confirmed", "Potvrzení rezervace"],
  ["declined", "Odmítnutí rezervace"],
  ["cancelled", "Zrušení rezervace"],
  ["contactReceived", "Odpověď: zprávu jsme dostali"],
  ["answer", "Odpověď na dotaz"],
] as const;
type Template = (typeof templates)[number][0];

const types = [
  ["room", "Ubytování"],
  ["table", "Stůl v restauraci"],
  ["wedding", "Svatba"],
  ["event", "Akce"],
] as const;
type Type = (typeof types)[number][0];

const tones: Partial<Record<Template, string>> = {
  received: "received",
  confirmed: "confirmed",
  declined: "declined",
  cancelled: "cancelled",
  contactReceived: "contact",
  answer: "answer",
};

const usesType = (template: Template) => ["received", "confirmed", "declined", "cancelled"].includes(template);

interface SentMail {
  id: string;
  to: string;
  subject: string;
  sent: boolean;
  at: string | null;
}

/** Ruční e-mail komukoliv: šablona se předvyplní a dá se přepsat, nebo univerzální e-mail s vlastním textem. */
export function SendMailPanel() {
  const toast = useToast();
  const [to, setTo] = useState("");
  const [locale, setLocale] = useState<Locale>("cs");
  const [template, setTemplate] = useState<Template>("universal");
  const [type, setType] = useState<Type>("room");
  const [mail, setMail] = useState<MailText>({ subject: "", body: "" });
  const [loaded, setLoaded] = useState<MailText | null>(null);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<SentMail[]>([]);

  const loadHistory = useCallback(() => {
    adminGet<{ mails: SentMail[] }>("send-mail").then((data) => setHistory(data.mails)).catch(() => undefined);
  }, []);
  useEffect(loadHistory, [loadHistory]);

  // Při změně šablony, druhu nebo jazyka se text připraví znovu. Rozepsaný text se bez dotazu nepřepíše.
  async function load(next: { template: Template; type: Type; locale: Locale }) {
    const edited = loaded && (mail.subject !== loaded.subject || mail.body !== loaded.body);
    if (edited && !window.confirm("Upravený text se nahradí novou šablonou. Pokračovat?")) return false;
    try {
      const text = await adminPost<MailText>("send-mail", { action: "template", ...next });
      setMail(text);
      setLoaded(text);
      return true;
    } catch (cause) {
      toast(errorText(cause), "error");
      return false;
    }
  }

  useEffect(() => {
    void load({ template, type, locale });
    // Výchozí šablona jednou po otevření.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function change(next: Partial<{ template: Template; type: Type; locale: Locale }>) {
    const merged = { template, type, locale, ...next };
    if (!(await load(merged))) return;
    setTemplate(merged.template);
    setType(merged.type);
    setLocale(merged.locale);
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!mail.subject.trim() || !mail.body.trim()) return toast("Doplňte předmět i text e-mailu.", "error");
    if (mail.body.includes("…") && !window.confirm("V textu zůstala výpustka „…“, kterou jste nejspíš chtěli doplnit. Odeslat i tak?")) return;
    setBusy(true);
    try {
      await adminPost("send-mail", { action: "send", to: to.trim(), ...mail, template, type, locale });
      toast(`E-mail odešel na ${to.trim()}.`);
      setTo("");
      setLoaded(null);
      await load({ template, type, locale });
      loadHistory();
    } catch (cause) {
      toast(cause instanceof SendError && cause.message === "mail-failed" ? "E-mail se nepodařilo odeslat. Zkontrolujte adresu a nastavení pošty." : errorText(cause), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageTitle hint="Napište komukoliv. Vyberte šablonu, text se předvyplní a můžete ho upravit. Univerzální šablona je prázdný e-mail s podpisem.">
        Odeslat e-mail
      </PageTitle>

      <form onSubmit={send} className="grid gap-8 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Field label="Komu">
            <input type="email" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="jmeno@example.cz" className="field-input" autoComplete="off" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Šablona">
              <select value={template} onChange={(e) => change({ template: e.target.value as Template })} className="field-input">
                {templates.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </Field>
            {usesType(template) && (
              <Field label="Čeho se týká">
                <select value={type} onChange={(e) => change({ type: e.target.value as Type })} className="field-input">
                  {types.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </Field>
            )}
          </div>
          <Tabs label="Jazyk e-mailu" value={locale} onChange={(l) => change({ locale: l })} options={locales.map((l) => [l, localeNames[l]] as const)} />
          {usesType(template) && (
            <p className="rounded-md bg-ochre-light p-3">Řádky s „…“ doplňte, třeba „Datum: so 12. 7. 2027“. V e-mailu z nich bude přehledný rámeček s údaji.</p>
          )}
          <MailEditor value={mail} onChange={setMail} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy || !to.trim()} className="btn-primary disabled:opacity-50">
              {busy ? "Odesílám…" : "Odeslat e-mail"}
            </button>
            <MailPreviewButton
              disabled={!mail.body.trim()}
              request={{ kind: "mail", ...mail, tone: tones[template], type: usesType(template) ? type : undefined, locale }}
            />
          </div>
        </div>

        <aside>
          <h2 className="text-xl font-semibold">Naposledy odeslané</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-wood-dark">Zatím nic.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {history.map((m) => (
                <li key={m.id} className="rounded-md bg-paper p-3">
                  <p className="truncate font-semibold" title={m.subject}>{m.subject}</p>
                  <p className="truncate text-sm text-wood-dark">{m.to}</p>
                  <p className="text-sm text-wood-dark">
                    {m.at ? new Date(m.at).toLocaleString("cs-CZ", { dateStyle: "short", timeStyle: "short" }) : ""}
                    {!m.sent && <span className="ml-2 font-semibold text-brick">neodešel</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </form>
    </div>
  );
}
