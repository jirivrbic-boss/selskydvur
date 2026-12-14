import "server-only";
import nodemailer from "nodemailer";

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

function toHtml(body: string) {
  const paragraphs = escapeHtml(body)
    .replace(/https?:\/\/[^\s<]+/g, (url) => `<a href="${url}" style="color:#a6321c;font-weight:bold">${url}</a>`)
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#f1f2ee;padding:24px 12px">
<div style="max-width:600px;margin:0 auto;background:#fff;border-top:10px solid #f3b541;padding:28px;font:16px/1.6 Arial,sans-serif;color:#2e1c14">
<p style="margin:0 0 24px;font:bold 22px Georgia,serif">Selský dvůr Nový Drahov</p>${paragraphs}</div></body></html>`;
}

interface Mail {
  to: string | string[];
  subject: string;
  body: string;
  replyTo?: string;
  inReplyTo?: string;
  /** Automatická zpráva, na kterou nemají odpovídat jiné automaty. */
  auto?: boolean;
}

/** Vrací, jestli e-mail odešel. Neodeslaný e-mail nesmí shodit uložení rezervace. */
export async function sendMail({ to, subject, body, replyTo, inReplyTo, auto }: Mail): Promise<boolean> {
  try {
    await transport().sendMail({
      from: { name: "Selský dvůr Nový Drahov", address: mailbox },
      to,
      subject: subject.replace(/[\r\n]+/g, " "),
      text: body,
      html: toHtml(body),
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
