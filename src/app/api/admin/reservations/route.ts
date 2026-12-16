import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, handler, requireAdmin } from "@/lib/server/admin";
import type { MailTone } from "@/lib/server/mail";
import {
  changeReservation, createByAdmin, deleteReservation, getReservation, localeSchema, mailGuest, reservationSchema, termsSchema,
} from "@/lib/server/reservations";

export const maxDuration = 60;

const mail = z.object({ subject: z.string().trim().min(1).max(200), body: z.string().trim().min(1).max(10_000) }).nullish();
const id = z.string().min(1).max(60);

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("confirm"), id, terms: termsSchema.default({}), mail }),
  z.object({ action: z.literal("offer"), id, terms: termsSchema, token: z.string().min(40).max(100), mail }),
  z.object({ action: z.literal("cancel"), id, mail }),
  z.object({ action: z.literal("update"), id, terms: termsSchema }),
  z.object({ action: z.literal("message"), id, mail: mail.unwrap().unwrap() }),
  z.object({ action: z.literal("complete"), id }),
  z.object({ action: z.literal("reopen"), id }),
  z.object({ action: z.literal("delete"), id }),
  z.object({
    action: z.literal("create"),
    reservation: reservationSchema.extend({
      email: z.union([z.literal(""), z.email()]),
      phone: z.string().trim().max(30),
      locale: localeSchema.default("cs"),
    }),
  }),
]);

export const POST = handler(async (request) => {
  await requireAdmin(request, "reservations");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const input = parsed.data;

  if (input.action === "create") {
    await createByAdmin(input.reservation);
    return NextResponse.json({ ok: true });
  }
  if (input.action === "delete") {
    await deleteReservation(input.id);
    return NextResponse.json({ ok: true });
  }

  // Zrušení potvrzené rezervace má v e-mailu jiný štítek než odmítnutí žádosti.
  const wasConfirmed = input.action === "cancel" && (await getReservation(input.id)).status === "confirmed";
  const at = new Date().toISOString();
  const next = await changeReservation(
    input.id,
    input.action === "confirm"
      ? { ...input.terms, status: "confirmed", offer: null }
      : input.action === "offer"
        ? { status: "offered", offer: { terms: input.terms, token: input.token, at } }
        : input.action === "cancel"
          ? { status: "cancelled", offer: null }
          : input.action === "update"
            ? input.terms
            : input.action === "complete"
              ? { status: "completed" }
              : input.action === "reopen"
                ? { status: "pending", offer: null }
                : {}
  );
  const message = "mail" in input ? input.mail : null;
  const tones: Partial<Record<typeof input.action, MailTone>> = {
    confirm: "confirmed",
    offer: "offer",
    cancel: wasConfirmed ? "cancelled" : "declined",
  };
  const look = { tone: tones[input.action], type: next.type, locale: next.locale };
  const mailed = message && next.email ? await mailGuest(input.id, next.email, message, false, look) : null;
  return NextResponse.json({ ok: true, mailed });
});
