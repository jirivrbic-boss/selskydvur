import { NextResponse } from "next/server";
import { handler, requireAdmin } from "@/lib/server/admin";
import { ownerEmails, sendMail } from "@/lib/server/mail";
import { sampleMails } from "@/lib/server/templates";

export const maxDuration = 60;

/** Pošle na adresy statku ukázku všech e-mailů, které chodí hostům. */
export const POST = handler(async (request) => {
  await requireAdmin(request, "texts");
  const mails = await sampleMails("cs");
  let sent = 0;
  for (const mail of mails) {
    if (await sendMail({ to: ownerEmails, subject: `[Ukázka] ${mail.subject}`, body: mail.body, heading: true, look: mail.look, auto: true })) sent++;
  }
  return NextResponse.json({ ok: sent === mails.length, sent, total: mails.length, to: ownerEmails });
});
