import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, db, handler, requireAdmin } from "@/lib/server/admin";
import { prepareReply } from "@/lib/server/inbox";
import { sendMail } from "@/lib/server/mail";
import type { InquiryDoc } from "@/types/firestore";

export const maxDuration = 60;

const id = z.string().min(1).max(60);
const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("reply"),
    id,
    subject: z.string().trim().min(1).max(200),
    body: z.string().trim().min(1).max(10_000),
  }),
  z.object({ action: z.literal("draft"), id }),
]);

export const POST = handler(async (request) => {
  await requireAdmin(request, "messages");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;

  if (input.action === "draft") {
    if (!(await prepareReply(input.id))) throw new ApiError(502, "ai-failed");
    return NextResponse.json({ ok: true });
  }

  const ref = db().collection("inquiries").doc(input.id);
  const inquiry = (await ref.get()).data() as InquiryDoc | undefined;
  if (!inquiry) throw new ApiError(404, "not-found");
  const { subject, body } = input;
  if (!(await sendMail({ to: inquiry.email, subject, body, inReplyTo: inquiry.messageId || undefined }))) {
    throw new ApiError(502, "mail-failed");
  }
  await ref.update({ status: "resolved", reply: { subject, body, at: new Date().toISOString() } });
  return NextResponse.json({ ok: true });
});
