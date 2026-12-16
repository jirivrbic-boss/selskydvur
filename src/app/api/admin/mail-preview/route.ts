import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, db, handler, requireAdmin } from "@/lib/server/admin";
import { mailHtml } from "@/lib/server/mail";
import { localeSchema } from "@/lib/server/reservations";
import { newsletterMail } from "@/lib/server/templates";
import type { NewsDoc } from "@/types/firestore";

const tone = z.enum(["received", "confirmed", "offer", "declined", "cancelled", "contact", "answer", "news", "subscribe"]);

const schema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("mail"),
    subject: z.string().max(200),
    body: z.string().max(10_000),
    tone: tone.optional(),
    type: z.enum(["room", "table", "wedding", "event"]).optional(),
    locale: localeSchema.default("cs"),
  }),
  z.object({ kind: z.literal("news"), newsId: z.string().min(1).max(60), locale: localeSchema.default("cs") }),
]);

/** Hotový e-mail tak, jak dorazí do schránky. Nic neodesílá. */
export const POST = handler(async (request) => {
  await requireAdmin(request);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;
  if (input.kind === "mail") {
    return NextResponse.json({
      subject: input.subject,
      html: mailHtml(input.body, input.subject || undefined, { tone: input.tone, type: input.type, locale: input.locale }),
    });
  }
  const news = (await db().collection("news").doc(input.newsId).get()).data() as Omit<NewsDoc, "id"> | undefined;
  if (!news) throw new ApiError(404, "not-found");
  const mail = await newsletterMail(news, input.locale);
  return NextResponse.json({ subject: mail.subject, html: mailHtml(mail.body, mail.subject, { tone: "news", locale: input.locale }) });
});
