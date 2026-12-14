import { after, NextResponse } from "next/server";
import { ApiError, handler, rateLimit } from "@/lib/server/admin";
import { localeSchema, requestReservation, reservationSchema } from "@/lib/server/reservations";

export const maxDuration = 60;

export const POST = handler(async (request) => {
  const body = await request.json().catch(() => null);
  // Skryté pole vyplní jen robot.
  if (body?.website) return NextResponse.json({ ok: true });
  const parsed = reservationSchema.safeParse(body);
  if (!parsed.success) throw new ApiError(400, "invalid");
  await rateLimit(request, "reservation", 6, 60);

  after(await requestReservation(parsed.data, localeSchema.catch("cs").parse(body.locale)));
  return NextResponse.json({ ok: true });
});
