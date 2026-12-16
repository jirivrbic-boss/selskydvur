import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { pragueNow } from "@/lib/dates";
import { localize } from "@/lib/localized";
import { ApiError, db, handler, requireAdmin } from "@/lib/server/admin";
import { PUBLIC_TAG } from "@/lib/server/firestore-rest";
import { prepareQuestion } from "@/lib/server/inbox";
import { sendMail } from "@/lib/server/mail";
import { simpleMail } from "@/lib/server/templates";
import { faqCategories, type QuestionDoc } from "@/types/firestore";

export const maxDuration = 60;

const localized = z.object({
  cs: z.string().trim().min(1).max(3000),
  en: z.string().trim().max(3000).optional(),
  de: z.string().trim().max(3000).optional(),
});
const id = z.string().min(1).max(60);
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("publish"), id, question: localized, answer: localized, category: z.enum(faqCategories) }),
  z.object({ action: z.literal("draft"), id }),
]);

export const POST = handler(async (request) => {
  await requireAdmin(request, "faq");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;

  if (input.action === "draft") {
    if (!(await prepareQuestion(input.id))) throw new ApiError(502, "ai-failed");
    return NextResponse.json({ ok: true });
  }

  const ref = db().collection("questions").doc(input.id);
  const asked = (await ref.get()).data() as QuestionDoc | undefined;
  if (!asked) throw new ApiError(404, "not-found");
  const { question, answer, category } = input;
  const clean = (value: typeof question) => Object.fromEntries(Object.entries(value).filter(([, text]) => text));
  const batch = db().batch();
  batch.set(db().collection("faq").doc(input.id), {
    question: clean(question),
    answer: clean(answer),
    category,
    date: pragueNow().date,
  });
  batch.delete(ref);
  await batch.commit();
  revalidateTag(PUBLIC_TAG);

  let mailed: boolean | null = null;
  if (asked.email) {
    const mail = await simpleMail("answer", asked.locale, {
      question: asked.question,
      answer: localize(answer, asked.locale),
    });
    mailed = await sendMail({ to: asked.email, ...mail, heading: true, look: { tone: "answer", locale: asked.locale } });
  }
  return NextResponse.json({ ok: true, mailed });
});
