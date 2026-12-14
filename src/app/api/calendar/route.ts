import { after, NextResponse } from "next/server";
import { handler, hasServiceAccount } from "@/lib/server/admin";
import { syncMail } from "@/lib/server/inbox";
import { getCalendar, getHours, getPension } from "@/lib/server/public-data";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** Veřejná obsazenost: zabrané dny a počty obsazených pokojů, bez osobních údajů. */
export const GET = handler(async () => {
  const [calendar, pension, hours] = await Promise.all([getCalendar(), getPension(), getHours()]);
  // Návštěvy webu zároveň udržují načítání pošty v chodu, nejvýš jednou za 10 minut.
  if (hasServiceAccount()) after(() => syncMail(10).catch((error) => console.error("Pošta:", error)));
  return NextResponse.json({ ...calendar, rooms: pension.rooms, hours });
});
