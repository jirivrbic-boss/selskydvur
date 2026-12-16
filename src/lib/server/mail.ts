import "server-only";
import nodemailer from "nodemailer";
import { contact } from "@/lib/contact";
import { siteUrl } from "@/lib/server/site-url";
import type { Locale } from "@/i18n/config";
import type { ReservationType } from "@/types/firestore";

/** Sem chodí všechna upozornění na nové rezervace, zprávy a dotazy. */
export const ownerEmails = (process.env.NOTIFY_EMAILS || "info@bauernhof.cz,farmaselskydvur@gmail.com")
  .split(",")
  .map((email) => email.trim())
  .filter(Boolean);

export const mailbox = process.env.MAIL_USER || "info@bauernhof.cz";

export const hasMail = () => Boolean(process.env.MAIL_PASSWORD);

function transport() {
  if (!hasMail()) throw new Error("Chybí MAIL_PASSWORD, viz NASTAVENI.md");
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "wes1-smtp.wedos.net",
    port: 465,
    secure: true,
    auth: { user: mailbox, pass: process.env.MAIL_PASSWORD },
    connectionTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export type MailTone = "received" | "confirmed" | "offer" | "declined" | "cancelled" | "contact" | "answer" | "news" | "subscribe";

/** Jak má e-mail vypadat: štítek se stavem, fotka podle druhu rezervace a jazyk popisků. */
export interface MailLook {
  tone?: MailTone;
  type?: ReservationType;
  locale?: Locale;
  /** Odkaz na odhlášení z newsletteru, ukáže se v patičce. */
  unsubscribe?: string;
}

const colors = {
  page: "#efe7d6",
  card: "#fbf8f1",
  paper: "#f4eee2",
  line: "#ddd0b4",
  ink: "#2e1c14",
  muted: "#6b5547",
  olive: "#59612e",
  forest: "#4a5228",
  brick: "#8e3b26",
  wood: "#7a5a3c",
};

const toneStyle: Record<MailTone, { background: string; color: string }> = {
  received: { background: colors.line, color: colors.ink },
  confirmed: { background: colors.forest, color: "#fff" },
  offer: { background: colors.wood, color: "#fff" },
  declined: { background: colors.brick, color: "#fff" },
  cancelled: { background: colors.brick, color: "#fff" },
  contact: { background: colors.line, color: colors.ink },
  answer: { background: colors.olive, color: "#fff" },
  news: { background: colors.olive, color: "#fff" },
  subscribe: { background: colors.line, color: colors.ink },
};

const labels: Record<Locale, Record<MailTone | "call" | "write" | "route" | "web" | "open" | "openOffer" | "openNews" | "openSubscribe" | "tagline" | "why" | "unsubscribe", string>> = {
  cs: {
    received: "Čeká na potvrzení", confirmed: "Potvrzeno", offer: "Návrh jiného termínu", declined: "Tentokrát to nevyjde",
    cancelled: "Zrušeno", contact: "Zprávu máme", answer: "Odpověď na dotaz",
    call: "Zavolat", write: "Napsat", route: "Jak k nám", web: "Web", open: "Otevřít", openOffer: "Zobrazit nabídku",
    tagline: "Restaurace a penzion na statku u Skalné",
    news: "Novinka ze statku", openNews: "Přečíst na webu", subscribe: "Potvrzení odběru", openSubscribe: "Potvrdit odběr",
    why: "Tento e-mail dostáváte, protože jste se přihlásili k odběru novinek.", unsubscribe: "Odhlásit odběr",
  },
  en: {
    received: "Awaiting confirmation", confirmed: "Confirmed", offer: "Alternative offer", declined: "Not possible this time",
    cancelled: "Cancelled", contact: "Message received", answer: "Answer to your question",
    call: "Call", write: "Email", route: "Directions", web: "Website", open: "Open", openOffer: "View the offer",
    tagline: "Restaurant and guesthouse on a farm near Skalná",
    news: "News from the farm", openNews: "Read on our website", subscribe: "Confirm subscription", openSubscribe: "Confirm subscription",
    why: "You are receiving this email because you subscribed to our news.", unsubscribe: "Unsubscribe",
  },
  de: {
    received: "Wartet auf Bestätigung", confirmed: "Bestätigt", offer: "Alternatives Angebot", declined: "Diesmal leider nicht",
    cancelled: "Storniert", contact: "Nachricht erhalten", answer: "Antwort auf Ihre Frage",
    call: "Anrufen", write: "Schreiben", route: "Anfahrt", web: "Website", open: "Öffnen", openOffer: "Angebot ansehen",
    tagline: "Restaurant und Pension auf dem Bauernhof bei Skalná",
    news: "Neues vom Hof", openNews: "Auf der Website lesen", subscribe: "Abo bestätigen", openSubscribe: "Abo bestätigen",
    why: "Sie erhalten diese E-Mail, weil Sie unsere Neuigkeiten abonniert haben.", unsubscribe: "Abmelden",
  },
};

/** Fotka v záhlaví podle toho, čeho se e-mail týká. Posílá se zmenšená přes optimalizaci obrázků webu. */
const photos: Record<ReservationType | "default", string> = {
  room: "/Fotky/Penzion_Pokoje/aDSC_0919.jpg",
  table: "/Fotky/Interier_Restaurace/DSC_7502.jpg",
  wedding: "/Fotky/Akce/DSC_7541-3.jpg",
  event: "/Fotky/Akce/DSC_7541-3.jpg",
  default: "/Fotky/Exterier_Dvur/DSC_7546.jpg",
};

const photoUrl = (path: string) => `${siteUrl()}/_next/image?url=${encodeURIComponent(path)}&w=1200&q=70`;

const link = (url: string, label = url) => `<a href="${url}" style="color:${colors.olive};font-weight:bold;text-decoration:underline">${label}</a>`;

function button(url: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 24px"><tr><td style="background:${colors.olive};border-radius:8px">
<a href="${url}" style="display:inline-block;padding:14px 28px;font:bold 16px Arial,sans-serif;color:#fff;text-decoration:none;border-radius:8px">${label}</a></td></tr></table>`;
}

/** Řádky „Datum: 1. 5.“ pod sebou (shrnutí rezervace) se ukážou jako lístek s údaji. */
function factsTable(lines: string[]) {
  const rows = lines.map((line, index) => {
    const colon = line.indexOf(": ");
    const border = index ? `border-top:1px dashed ${colors.line};` : "";
    return `<tr><td style="${border}padding:10px 16px 10px 0;color:${colors.muted};font-size:14px;vertical-align:top;white-space:nowrap">${line.slice(0, colon)}</td><td style="${border}padding:10px 0;font-weight:bold;font-size:16px;color:${colors.ink}">${line.slice(colon + 2)}</td></tr>`;
  });
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:4px 0 24px;background:${colors.paper};border-left:5px solid ${colors.olive};border-radius:6px"><tr><td style="padding:8px 22px"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif">${rows.join("")}</table></td></tr></table>`;
}

const isSignature = (lines: string[]) => /^(S pozdravem|Děkujeme|Kind regards|Best regards|Mit freundlichen Grüßen|Viele Grüße)/i.test(lines[0]);

/** Vzhled e-mailu. Obsah se bere z prostého textu, takže platí i pro zprávy upravené v administraci. */
export function mailHtml(body: string, heading?: string, look: MailLook = {}) {
  const locale = look.locale ?? "cs";
  const label = labels[locale];
  const blocks = escapeHtml(body)
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  const html = blocks
    .map((block) => {
      const lines = block.split("\n");
      if (lines.length > 1 && lines.every((line) => /^[^:]{2,40}: \S/.test(line))) return factsTable(lines);
      // Odkaz na samostatném řádku (třeba na protinabídku) je velké tlačítko.
      const lone = lines.findIndex((line) => /^https?:\/\/\S+$/.test(line));
      if (lone >= 0) {
        const before = lines.slice(0, lone).join("<br>");
        const after = lines.slice(lone + 1).join("<br>");
        return `${before ? `<p style="margin:0 0 12px">${before}</p>` : ""}${button(lines[lone], look.tone === "offer" ? label.openOffer : look.tone === "news" ? label.openNews : look.tone === "subscribe" ? label.openSubscribe : label.open)}${after ? `<p style="margin:0 0 16px">${after}</p>` : ""}`;
      }
      if (lines.length > 1 && isSignature(lines)) {
        const [greeting, name, ...rest] = lines;
        return `<p style="margin:28px 0 0;padding-top:20px;border-top:1px solid ${colors.line};color:${colors.muted};font-size:15px">${greeting}<br><span style="font:bold 18px Georgia,serif;color:${colors.ink}">${name ?? ""}</span>${rest.length ? `<br>${rest.join("<br>")}` : ""}</p>`;
      }
      const text = lines.join("<br>").replace(/https?:\/\/[^\s<]+/g, (url) => link(url));
      return `<p style="margin:0 0 16px">${text}</p>`;
    })
    .join("");
  // Krátký úvod, který schránka ukáže vedle předmětu.
  const preview = blocks.find((block, index) => index > 0 && !block.includes(": "))?.replace(/\s+/g, " ").slice(0, 140) ?? "";
  const tone = look.tone && toneStyle[look.tone];
  const badge = tone
    ? `<span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${tone.background};color:${tone.color};font:bold 13px Arial,sans-serif;letter-spacing:.3px">${label[look.tone!]}</span>`
    : "";
  const title = heading ? `<h1 style="margin:${badge ? "14px" : "0"} 0 22px;font:bold 27px/1.25 Georgia,'Times New Roman',serif;color:${colors.ink}">${escapeHtml(heading)}</h1>` : "";
  const photo = photos[look.type ?? "default"];
  const site = siteUrl();
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Selský dvůr, ${contact.street}, ${contact.city}`)}`;
  const footerLink = (href: string, text: string) =>
    `<a href="${href}" style="display:inline-block;margin:0 6px 8px;padding:8px 14px;border:1px solid ${colors.line};border-radius:999px;color:${colors.ink};font:bold 13px Arial,sans-serif;text-decoration:none">${text}</a>`;

  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(heading ?? "Selský dvůr")}</title></head>
<body style="margin:0;padding:0;background:${colors.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${colors.page}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td align="center" style="padding:0 0 18px"><a href="${site}"><img src="${site}/Fotky/Grafika_Assets/logo_cz.png" width="230" alt="Selský dvůr Nový Drahov" style="display:block;width:230px;max-width:70%;height:auto;border:0"></a>
<div style="margin-top:8px;font:italic 15px Georgia,serif;color:${colors.muted}">${label.tagline}</div></td></tr>
<tr><td style="background:${colors.card};border-radius:14px;overflow:hidden;box-shadow:0 1px 0 ${colors.line}">
<img src="${photoUrl(photo)}" width="600" alt="" style="display:block;width:100%;height:auto;max-height:240px;object-fit:cover;border:0;border-radius:14px 14px 0 0">
<div style="height:6px;background:${colors.olive}"></div>
<div style="padding:30px 32px 32px;font:16px/1.65 Arial,Helvetica,sans-serif;color:${colors.ink}">${badge}${title}${html}</div>
</td></tr>
<tr><td align="center" style="padding:26px 10px 8px">
${footerLink(contact.phoneHref, `${label.call}: ${contact.phone}`)}${footerLink(contact.emailHref, `${label.write}: ${contact.email}`)}${footerLink(maps, label.route)}
<p style="margin:12px 0 0;font:13px/1.6 Arial,sans-serif;color:${colors.muted}">Selský dvůr Nový Drahov, ${contact.street}, ${contact.city}<br><a href="${site}" style="color:${colors.muted}">${site.replace(/^https?:\/\//, "")}</a></p>${
    look.unsubscribe
      ? `<p style="margin:14px 0 0;font:12px/1.6 Arial,sans-serif;color:${colors.muted}">${label.why}<br><a href="${look.unsubscribe}" style="color:${colors.muted};text-decoration:underline">${label.unsubscribe}</a></p>`
      : ""
  }
</td></tr></table></td></tr></table></body></html>`;
}

interface Mail {
  to: string | string[];
  subject: string;
  body: string;
  replyTo?: string;
  inReplyTo?: string;
  /** Automatická zpráva, na kterou nemají odpovídat jiné automaty. */
  auto?: boolean;
  /** Předmět se zopakuje jako nadpis e-mailu. */
  heading?: boolean;
  look?: MailLook;
  /** Adresa pro odhlášení jedním kliknutím přímo ze schránky (Gmail, Seznam). */
  listUnsubscribe?: string;
}

/** Vrací, jestli e-mail odešel. Neodeslaný e-mail nesmí shodit uložení rezervace. */
export async function sendMail({ to, subject, body, replyTo, inReplyTo, auto, heading, look, listUnsubscribe }: Mail): Promise<boolean> {
  try {
    await transport().sendMail({
      from: { name: "Selský dvůr Nový Drahov", address: mailbox },
      to,
      subject: subject.replace(/[\r\n]+/g, " "),
      text: body,
      html: mailHtml(body, heading ? subject : undefined, look),
      replyTo,
      inReplyTo,
      references: inReplyTo,
      headers: {
        ...(auto && { "Auto-Submitted": "auto-generated" }),
        ...(listUnsubscribe && { "List-Unsubscribe": `<${listUnsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }),
      },
    });
    return true;
  } catch (error) {
    console.error("E-mail se nepodařilo odeslat:", error);
    return false;
  }
}

export function notifyOwner(subject: string, body: string, replyTo?: string) {
  return sendMail({ to: ownerEmails, subject, body, replyTo, auto: true });
}
