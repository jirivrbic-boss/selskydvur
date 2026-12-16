import { after, NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, handler, limitRecipient, rateLimit } from "@/lib/server/admin";
import { handleInquiry, saveInquiry } from "@/lib/server/inbox";
import { sendMail } from "@/lib/server/mail";
import { contactSchema, localeSchema } from "@/lib/server/reservations";
import { simpleMail } from "@/lib/server/templates";

export const maxDuration = 60;

const schema = z.object({
  name: contactSchema.name,
  email: contactSchema.email,
  phone: z.union([z.literal(""), contactSchema.phone]),
  message: z.string().trim().min(3).max(5000),
});

export const POST = handler(async (request) => {
  const body = await request.json().catch(() => null);
  if (body?.website) return NextResponse.json({ ok: true });
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "invalid");
  await rateLimit(request, "contact", 5, 60);
  await limitRecipient(parsed.data.email);

  const locale = localeSchema.catch("cs").parse(body.locale);
  const inquiry = { ...parsed.data, locale, source: "form" as const };
  const id = await saveInquiry(inquiry);
  after(async () => {
    const mail = await simpleMail("contactReceived", locale, {});
    await Promise.all([sendMail({ to: inquiry.email, ...mail, auto: true, heading: true, look: { tone: "contact", locale } }), handleInquiry(id, inquiry)]);
  });
  return NextResponse.json({ ok: true });
});
