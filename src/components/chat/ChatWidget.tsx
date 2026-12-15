"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { contact } from "@/lib/contact";

type Turn = { role: "user" | "assistant"; content: string };

/** Jen tyto cesty se v odpovědi promění v odkaz, cizí adresy zůstanou textem. */
const pathPattern = /(\/(?:rezervace|penzion|restaurace|udalosti|aktuality|vylety|dotazy|kontakt|galerie)(?:\?typ=(?:pokoj|stul|svatba|akce))?)(?![\w/])/g;

export function ChatWidget() {
  // V průvodci rezervací by na telefonu tlačítko zakrývalo odeslání.
  const pathname = usePathname();
  const t = useTranslations("chat");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [turns, failed, open]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function ask(question: string) {
    const content = question.trim();
    if (!content || busy) return;
    const history: Turn[] = [...turns, { role: "user", content }];
    setTurns(history);
    setText("");
    setFailed(false);
    setBusy(true);
    try {
      const recent = history.slice(-11);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, messages: recent[0].role === "user" ? recent : recent.slice(1) }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += value;
        setTurns([...history, { role: "assistant", content: answer }]);
      }
    } catch (error) {
      console.error(error);
      // Otázka se vrátí do pole, aby šla poslat znovu bez přepisování.
      setTurns(turns);
      setText(content);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(text);
  }

  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="chat"
        className={`fixed bottom-4 right-4 z-40 cursor-pointer rounded-full border-2 border-cream bg-wood-deep px-6 py-3.5 font-semibold text-cream shadow-lg transition-[background-color,transform] hover:bg-brick active:scale-95 ${open || pathname === "/rezervace" ? "max-sm:hidden" : ""}`}
      >
        {open ? t("close") : t("open")}
      </button>

      {open && (
        <section
          id="chat"
          aria-label={t("title")}
          className="rise-in fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] flex-col overflow-hidden rounded-t-xl border-2 border-wood-deep bg-cream shadow-2xl sm:inset-x-auto sm:bottom-20 sm:right-4 sm:h-[34rem] sm:max-h-[calc(100dvh-7rem)] sm:w-[25rem] sm:rounded-xl"
        >
          <header className="flex items-start justify-between gap-3 bg-paper-dark px-5 py-4">
            <div>
              <h2 className="text-2xl font-semibold">{t("title")}</h2>
              <p className="text-sm">{t("ai")}</p>
            </div>
            <button type="button" onClick={() => { setOpen(false); opener.current?.focus(); }} aria-label={t("close")} className="-mr-2 h-10 w-10 cursor-pointer text-3xl leading-none">
              ×
            </button>
          </header>

          <div ref={log} role="log" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <Bubble turn={{ role: "assistant", content: t("hello") }} />
            {turns.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {(["s1", "s2", "s3"] as const).map((key) => (
                  <button key={key} type="button" onClick={() => ask(t(key))} className="chip px-3 py-1.5 text-[0.95rem]">
                    {t(key)}
                  </button>
                ))}
              </div>
            )}
            {turns.map((turn, i) => (
              <Bubble key={i} turn={turn} />
            ))}
            {busy && turns.at(-1)?.role === "user" && <p className="animate-pulse text-wood-dark">{t("typing")}</p>}
            {failed && <p role="alert" className="rounded-md bg-brick/10 p-3 font-semibold text-brick">{t("error", { phone: contact.phone })}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 border-t border-wood-light/60 px-4 py-2 text-sm">
            <span className="text-wood-dark">{t("human")}</span>
            <a href={contact.phoneHref} className="text-link">{t("call")}: {contact.phone}</a>
            <Link href="/kontakt#formular" onClick={() => setOpen(false)} className="text-link">{t("form")}</Link>
          </div>
          <form onSubmit={submit} className="flex gap-2 px-4 pb-4 pt-1">
            <textarea
              ref={input}
              rows={1}
              maxLength={1000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
              }}
              aria-label={t("placeholder")}
              placeholder={t("placeholder")}
              className="field-input resize-none"
            />
            <button type="submit" disabled={busy || !text.trim()} className="btn-primary btn-small disabled:opacity-50">
              {t("send")}
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function Bubble({ turn }: { turn: Turn }) {
  const mine = turn.role === "user";
  return (
    <p className={`w-fit max-w-[88%] whitespace-pre-line rounded-lg px-4 py-2.5 ${mine ? "ml-auto bg-wood-deep text-cream" : "bg-paper"}`}>
      {mine
        ? turn.content
        : turn.content.split(pathPattern).map((part, i) =>
            i % 2 ? (
              <Link key={i} href={part} className="text-link">{part}</Link>
            ) : (
              <Fragment key={i}>{part}</Fragment>
            )
          )}
    </p>
  );
}
