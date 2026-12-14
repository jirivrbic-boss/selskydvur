import "server-only";
import { cache } from "react";
import { addDays, pragueNow } from "@/lib/dates";
import type { Hours } from "@/lib/hours";
import { menuSections, type MenuSection } from "@/lib/menu-data";
import { defaultPension, type Pension } from "@/lib/pension-data";
import type { EventDoc, FaqDoc, NewsDoc, StayDoc } from "@/types/firestore";
import { fetchDoc, fetchList } from "@/lib/server/firestore-rest";

/** Null, dokud provozní dobu nikdo nevyplnil: web ji pak raději neukazuje, než aby si vymýšlel. */
export const getHours = cache(async (): Promise<Hours | null> => {
  const hours = await fetchDoc<Hours>("settings/hours");
  return hours?.week?.length === 7 ? { week: hours.week, exceptions: hours.exceptions ?? [] } : null;
});

export const getPension = cache(async (): Promise<Pension> => {
  const pension = await fetchDoc<Pension>("settings/pension");
  return pension?.rooms?.length ? pension : defaultPension;
});

export const getMenu = cache(async (): Promise<MenuSection[]> => {
  const menu = await fetchDoc<{ sections: MenuSection[] }>("settings/menu");
  if (!menu?.sections?.length) return menuSections;
  return menu.sections
    .map((section) => ({ ...section, items: section.items.filter((item) => !item.hidden) }))
    .filter((section) => section.items.length > 0);
});

export const getNews = cache(async () => {
  const news = await fetchList<Omit<NewsDoc, "id">>("news", { field: "published", op: "EQUAL", value: true });
  return news.sort((a, b) => b.date.localeCompare(a.date));
});

export const getFaq = cache(() => fetchList<Omit<FaqDoc, "id">>("faq"));

/** Obsazenost od minulého měsíce dál. */
export const getCalendar = cache(async () => {
  const since = addDays(pragueNow().date, -31);
  const [events, stays] = await Promise.all([
    fetchList<Omit<EventDoc, "id">>("events", { field: "date", op: "GREATER_THAN_OR_EQUAL", value: since }),
    fetchList<Omit<StayDoc, "id">>("stays", { field: "to", op: "GREATER_THAN_OR_EQUAL", value: since }),
  ]);
  return {
    events: events.map(({ id, title, date, description, kind, blocks }) => ({ id, title, date, description, kind, blocks })),
    stays: stays.map(({ from, to, roomTypeId, rooms }) => ({ from, to, roomTypeId, rooms })),
  };
});

export type CalendarData = Awaited<ReturnType<typeof getCalendar>>;
