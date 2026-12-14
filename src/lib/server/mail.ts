import "server-only";
import nodemailer from "nodemailer";
import { contact } from "@/lib/contact";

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

const link = (url: string, label = url) => `<a href="${url}" style="color:#a6321c;font-weight:bold">${label}</a>`;

/** Řádky „Datum: 1. 5.“ pod sebou (shrnutí rezervace) se ukážou jako přehledná tabulka. */
function factsTable(lines: string[]) {
  const rows = lines.map((line) => {
    const colon = line.indexOf(": ");
    return `<tr><td style="padding:7px 16px 7px 0;color:#6b5547;vertical-align:top">${line.slice(0, colon)}</td><td style="padding:7px 0;font-weight:bold">${line.slice(colon + 2)}</td></tr>`;
  });
  return `<table role="presentation" style="width:100%;border-collapse:collapse;background:#fbf3df;margin:0 0 20px"><tr><td style="padding:12px 18px"><table role="presentation" style="border-collapse:collapse;font:16px/1.4 Arial,sans-serif;color:#2e1c14">${rows.join("")}</table></td></tr></table>`;
}

/** Vzhled e-mailu. Obsah se bere z prostého textu, takže platí i pro zprávy upravené v administraci. */
export function mailHtml(body: string, heading?: string) {
  const blocks = escapeHtml(body)
    .split(/\n{2,}/)
    .filter((block) => block.trim())
    .map((block) => {
      const lines = block.trim().split("\n");
      if (lines.length > 1 && lines.every((line) => /^[^:]{2,40}: \S/.test(line))) return factsTable(lines);
      const text = lines.join("<br>").replace(/https?:\/\/[^\s<]+/g, (url) => link(url));
      return `<p style="margin:0 0 16px">${text}</p>`;
    })
    .join("");
  const title = heading && `<h1 style="margin:0 0 20px;font:bold 26px/1.25 Georgia,serif">${escapeHtml(heading)}</h1>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f1f2ee;padding:24px 12px">
<div style="max-width:600px;margin:0 auto;background:#fff;color:#2e1c14;font:16px/1.6 Arial,sans-serif">
<div style="background:#f3b541;border-bottom:8px solid #2e1c14;padding:18px 28px;font:bold 20px Georgia,serif">Selský dvůr Nový Drahov</div>
<div style="padding:28px">${title ?? ""}${blocks}</div></div>
<p style="max-width:600px;margin:16px auto 0;text-align:center;font:13px/1.5 Arial,sans-serif;color:#6b5547">${contact.street}, ${contact.city}<br>${link(contact.phoneHref, contact.phone)} &nbsp; ${link(contact.emailHref, contact.email)}</p></body></html>`;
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
}

/** Vrací, jestli e-mail odešel. Neodeslaný e-mail nesmí shodit uložení rezervace. */
export async function sendMail({ to, subject, body, replyTo, inReplyTo, auto, heading }: Mail): Promise<boolean> {
  try {
    await transport().sendMail({
      from: { name: "Selský dvůr Nový Drahov", address: mailbox },
      to,
      subject: subject.replace(/[\r\n]+/g, " "),
      text: body,
      html: mailHtml(body, heading ? subject : undefined),
      replyTo,
      inReplyTo,
      references: inReplyTo,
      headers: auto ? { "Auto-Submitted": "auto-generated" } : undefined,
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
