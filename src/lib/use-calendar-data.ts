"use client";

import { useEffect, useState } from "react";
import type { Hours } from "@/lib/hours";
import type { RoomType } from "@/lib/pension-data";
import type { EventDoc, StayDoc } from "@/types/firestore";

export interface CalendarResponse {
  events: EventDoc[];
  stays: Omit<StayDoc, "id">[];
  rooms: RoomType[];
  hours: Hours | null;
}

export function useCalendarData() {
  const [data, setData] = useState<CalendarResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/calendar", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then(setData)
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return { data, failed };
}
