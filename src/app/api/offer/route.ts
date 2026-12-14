import { after, NextResponse } from "next/server";
import { z } from "zod";
import { localize } from "@/lib/localized";
import { ApiError, handler, rateLimit } from "@/lib/server/admin";
import { getPension } from "@/lib/server/public-data";
import { answerOffer, getOffer } from "@/lib/server/reservations";
import type { ReservationTerms } from "@/types/firestore";

export const maxDuration = 60;

const key = { id: z.string().min(1).max(60).regex(/^[\w-]+$/), token: z.string().min(32).max(100) };

export const GET = handler(async (request) => {
  const params = new URL(request.url).searchParams;
  const parsed = z.object(key).safeParse({ id: params.get("id"), token: params.get("t") });
  if (!parsed.success) throw new ApiError(404, "not-found");
  await rateLimit(request, "offer", 60, 60);
  const r = await getOffer(parsed.data.id, parsed.data.token);
  const { rooms } = await getPension();
  const view = (terms: ReservationTerms) => ({
    date: terms.date,
    time: terms.time,
    checkIn: terms.checkIn,
    checkOut: terms.checkOut,
    guests: terms.guests,
    rooms: terms.rooms,
    roomName: rooms.filter((t) => t.id === terms.roomTypeId).map((t) => localize(t.name, r.locale ?? "cs"))[0],
  });
  return NextResponse.json({ status: r.status, original: view(r), offered: view({ ...r, ...r.offer!.terms }) });
});

export const POST = handler(async (request) => {
  const parsed = z.object({ ...key, accept: z.boolean() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "invalid");
  await rateLimit(request, "offer", 60, 60);
  after(await answerOffer(parsed.data.id, parsed.data.token, parsed.data.accept));
  return NextResponse.json({ ok: true });
});
