import { FieldValue } from "firebase-admin/firestore";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, db, handler, rateLimit } from "@/lib/server/admin";
import { prepareQuestion } from "@/lib/server/inbox";
import { notifyOwner } from "@/lib/server/mail";
import { contactSchema, localeSchema } from "@/lib/server/reservations";
import { siteUrl } from "@/lib/server/site-url";
import { faqCategories } from "@/types/firestore";

export const maxDuration = 60;

const schema = z.object({
  question: z.string().trim().min(8).max(600),
  email: z.union([z.literal(""), contactSchema.email]),
  category: z.enum(faqCategories),
});

export const POST = handler(async (request) => {
  const body = await request.json().catch(() => null);
  if (body?.website) return NextResponse.json({ ok: true });
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "invalid");
  await rateLimit(request, "question", 5, 60);

  const ref = await db()
    .collection("questions")
    .add({
      ...parsed.data,
      locale: localeSchema.catch("cs").parse(body.locale),
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
    });
  after(async () => {
    const draft = await prepareQuestion(ref.id);
    await notifyOwner(
      "Nový veřejný dotaz na webu",
      `${parsed.data.question}${draft ? `\n\nPřipravená odpověď ke schválení:\n\n${draft.answer.cs}` : ""}\n\n${siteUrl()}/cs/admin/dotazy`
    );
  });
  return NextResponse.json({ ok: true });
});
