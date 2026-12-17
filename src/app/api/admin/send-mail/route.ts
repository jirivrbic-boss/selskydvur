import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, countLimit, db, handler, requireAdmin } from "@/lib/server/admin";
import { sendMail, type MailTone } from "@/lib/server/mail";
import { localeSchema } from "@/lib/server/reservations";
import { freeTemplates, templateMail } from "@/lib/server/templates";

const type = z.enum(["room", "table", "wedding", "event"]);

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("template"), template: z.enum(freeTemplates), type, locale: localeSchema }),
  z.object({
    action: z.literal("send"),
    to: z.email().max(200),
    subject: z.string().trim().min(1).max(200),
    body: z.string().trim().min(1).max(10_000),
    template: z.enum(freeTemplates),
    type,
    locale: localeSchema,
  }),
]);

const tones: Partial<Record<(typeof freeTemplates)[number], MailTone>> = {
  received: "received",
  confirmed: "confirmed",
  declined: "declined",
  cancelled: "cancelled",
  contactReceived: "contact",
  answer: "answer",
};

/** Ruční e-mail z administrace: připraví text šablony, nebo e-mail odešle a zapíše do historie. */
export const POST = handler(async (request) => {
  const session = await requireAdmin(request, "messages");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;

  if (input.action === "template") return NextResponse.json(await templateMail(input.template, input.type, input.locale));
  // Pojistka pro případ ukradeného účtu: z administrace nejde rozeslat spam.
  await countLimit("admin-send-mail", 100, 24 * 60);

  const reservationTemplate = !["universal", "contactReceived", "answer"].includes(input.template);
  const sent = await sendMail({
    to: input.to,
    subject: input.subject,
    body: input.body,
    heading: true,
    look: { tone: tones[input.template], type: reservationTemplate ? input.type : undefined, locale: input.locale },
  });
  await db().collection("sentMails").add({
    to: input.to,
    subject: input.subject,
    body: input.body,
    by: session.email,
    sent,
    at: FieldValue.serverTimestamp(),
  });
  if (!sent) throw new ApiError(502, "mail-failed");
  return NextResponse.json({ ok: true });
});

/** Posledních 20 ručně odeslaných e-mailů. */
export const GET = handler(async (request) => {
  await requireAdmin(request, "messages");
  const snap = await db().collection("sentMails").orderBy("at", "desc").limit(20).get();
  return NextResponse.json({
    mails: snap.docs.map((d) => ({
      id: d.id,
      to: d.get("to"),
      subject: d.get("subject"),
      sent: d.get("sent"),
      at: d.get("at")?.toDate().toISOString() ?? null,
    })),
  });
});
