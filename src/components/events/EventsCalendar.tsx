"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { collection, getDocs, query, where } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";

interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  description?: string;
  kind: "event" | "shift";
  department?: string;
  startTime?: string;
  endTime?: string;
  employeeName?: string;
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function EventsCalendar() {
  const t = useTranslations("events");
  const [current, setCurrent] = useState(() => new Date());
  const [selected, setSelected] = useState<string | null>(toDateKey(new Date()));
  const [items, setItems] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [eventsSnap, shiftsSnap] = await Promise.all([
          getDocs(collection(getFirebaseDb(), "events")),
          getDocs(query(collection(getFirebaseDb(), "shifts"), where("status", "==", "approved"))),
        ]);

        const events: CalendarEvent[] = eventsSnap.docs.map((doc) => {
          const d = doc.data();
          return {
            id: doc.id,
            date: d.date as string,
            title: d.title as string,
            description: d.description as string | undefined,
            kind: "event",
          };
        });

        const shifts: CalendarEvent[] = shiftsSnap.docs.map((doc) => {
          const d = doc.data();
          return {
            id: doc.id,
            date: d.date as string,
            title: d.employeeName as string,
            description: undefined,
            kind: "shift",
            department: d.department as string,
            startTime: d.startTime as string,
            endTime: d.endTime as string,
            employeeName: d.employeeName as string,
          };
        });

        setItems([...events, ...shifts]);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const year = current.getFullYear();
  const month = current.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const datesWithItems = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => set.add(i.date));
    return set;
  }, [items]);

  const selectedItems = useMemo(
    () => (selected ? items.filter((i) => i.date === selected) : []),
    [items, selected]
  );

  const monthLabel = current.toLocaleDateString("cs-CZ", { month: "long", year: "numeric" });

  function prevMonth() {
    setCurrent(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setCurrent(new Date(year, month + 1, 1));
  }

  const departmentLabel = (dept?: string) => {
    if (!dept) return "";
    const map: Record<string, string> = {
      kuchyne: t("departments.kitchen"),
      bar: t("departments.bar"),
      pomocni: t("departments.helper"),
    };
    return map[dept] ?? dept;
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="paper-card">
        <div className="mb-4 flex items-center justify-between">
          <button type="button" onClick={prevMonth} className="btn-secondary px-3 py-1.5 text-sm">
            ‹
          </button>
          <h2 className="font-serif text-xl capitalize text-wood-deep">{monthLabel}</h2>
          <button type="button" onClick={nextMonth} className="btn-secondary px-3 py-1.5 text-sm">
            ›
          </button>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-wood-dark/70">
          {["Po", "Út", "St", "Čt", "Pá", "So", "Ne"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startOffset }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const key = `${year}-${pad(month + 1)}-${pad(day)}`;
            const hasItems = datesWithItems.has(key);
            const isSelected = selected === key;
            const isToday = key === toDateKey(new Date());

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected(key)}
                className={`relative aspect-square rounded-lg text-sm transition ${
                  isSelected
                    ? "bg-wood-dark text-cream"
                    : isToday
                      ? "bg-wood-light/40 font-semibold text-wood-deep"
                      : "hover:bg-wood-light/20 text-wood-dark"
                }`}
              >
                {day}
                {hasItems && (
                  <span
                    className={`absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full ${
                      isSelected ? "bg-cream" : "bg-brick"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <h3 className="mb-4 font-serif text-xl text-wood-deep">
          {selected
            ? t("dayProgram", {
                date: new Date(selected + "T12:00:00").toLocaleDateString("cs-CZ", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                }),
              })
            : t("selectDay")}
        </h3>

        {loading && <p className="text-wood-dark/60">{t("loading")}</p>}

        {!loading && selectedItems.length === 0 && selected && (
          <p className="paper-card text-center text-wood-dark/70">{t("noEvents")}</p>
        )}

        <div className="space-y-3">
          {selectedItems.map((item) => (
            <div
              key={item.id}
              className={`paper-card border-l-4 ${
                item.kind === "shift" ? "border-l-forest" : "border-l-brick"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-medium uppercase tracking-wide text-wood-dark/60">
                    {item.kind === "shift" ? t("shiftLabel") : t("eventLabel")}
                  </span>
                  <h4 className="font-serif text-lg text-wood-deep">
                    {item.kind === "shift"
                      ? `${item.employeeName} — ${departmentLabel(item.department)}`
                      : item.title}
                  </h4>
                  {item.kind === "shift" && item.startTime && (
                    <p className="text-sm text-wood-dark/80">
                      {item.startTime}
                      {item.endTime ? ` – ${item.endTime}` : ""}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-1 text-sm text-wood-dark/80">{item.description}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 text-xs text-wood-dark/60">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-brick" /> {t("legendEvents")}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-forest" /> {t("legendShifts")}
          </span>
        </div>
      </div>
    </div>
  );
}
