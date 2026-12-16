import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, handler, requireAdmin } from "@/lib/server/admin";
import { createOfferToken, getReservation, offerLink, termsSchema } from "@/lib/server/reservations";
import { blankMail, reservationMail } from "@/lib/server/templates";

const schema = z.object({
  id: z.string().min(1).max(60),
  kind: z.enum(["confirmed", "offer", "declined", "cancelled", "message"]),
  terms: termsSchema.default({}),
});

/** Připraví text e-mailu k náhledu. Nic neodesílá ani neukládá. */
export const POST = handler(async (request) => {
  await requireAdmin(request, "reservations");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  const { id, kind, terms } = parsed.data;
  const reservation = await getReservation(id);
  if (kind === "message") return NextResponse.json(await blankMail(reservation));
  const token = kind === "offer" ? createOfferToken() : undefined;
  const link = token && offerLink(id, token, reservation.locale);
  return NextResponse.json({ ...(await reservationMail(kind, reservation, { terms, link })), token });
});
