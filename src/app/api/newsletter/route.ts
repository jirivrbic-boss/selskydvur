import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, handler, limitRecipient, rateLimit } from "@/lib/server/admin";
import { confirmSubscription, subscribe, unsubscribe, unsubscribeEmail } from "@/lib/server/newsletter";
import { localeSchema } from "@/lib/server/reservations";

const token = z.string().min(10).max(100);

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("subscribe"),
    email: z.email().max(200),
    // Bez zaškrtnutého souhlasu se nikdo nepřihlásí.
    consent: z.literal(true),
    consentText: z.string().trim().min(10).max(500),
    locale: localeSchema,
    website: z.string().max(0).optional(),
  }),
  z.object({ action: z.literal("confirm"), token }),
  z.object({ action: z.literal("unsubscribe"), token }),
  z.object({ action: z.literal("unsubscribeEmail"), email: z.email().max(200) }),
]);

export const POST = handler(async (request) => {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;
  if (input.action === "confirm") await confirmSubscription(input.token);
  else if (input.action === "unsubscribe") await unsubscribe(input.token);
  else if (input.action === "unsubscribeEmail") {
    await rateLimit(request, "unsubscribe", 10, 60);
    await unsubscribeEmail(input.email);
  }
  else {
    await rateLimit(request, "newsletter", 5, 60);
    await limitRecipient(input.email);
    await subscribe(input.email, input.locale, input.consentText);
  }
  return NextResponse.json({ ok: true });
});
