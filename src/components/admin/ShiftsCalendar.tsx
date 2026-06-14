"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { ShiftDoc } from "@/types/firestore";
import { StatusBadge } from "@/components/admin/AdminUi";
import {
  countApprovedForDate,
  getShiftLimit,
  getShiftsForDate,
  getUserShiftOnDate,
  isDayFull,
  pad,
  parseDateKey,
  toDateKey,
} from "@/lib/shift-limits";

type Props = {
  shifts: ShiftDoc[];
  isAdmin: boolean;
  userId?: string;
  onRequestDay: (dateKey: string) => Promise<void>;
  onCancelRequest: (shiftId: string) => Promise<void>;
  onApprove: (shiftId: string) => void;
  onReject: (shiftId: string) => void;
  onRemove: (shiftId: string) => void;
  busy?: boolean;
};

export function ShiftsCalendar({
  shifts,
  isAdmin,
  userId,
  onRequestDay,
  onCancelRequest,
  onApprove,
  onReject,
  onRemove,
  busy,
}: Props) {
  const t = useTranslations("admin");
  const [current, setCurrent] = useState(() => new Date());
  const [selected, setSelected] = useState<string | null>(toDateKey(new Date()));
  const [message, setMessage] = useState("");

  const year = current.getFullYear();
  const month = current.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = current.toLocaleDateString("cs-CZ", { month: "long", year: "numeric" });

  const selectedShifts = useMemo(
    () => (selected ? getShiftsForDate(shifts, selected) : []),
    [shifts, selected]
  );

  const selectedApproved = selectedShifts.filter((s) => s.status === "approved");
  const selectedPending = selectedShifts.filter((s) => s.status === "requested");
  const selectedLimit = selected ? getShiftLimit(selected) : 0;
  const selectedCount = selected ? countApprovedForDate(shifts, selected) : 0;
  const myShift = selected && userId ? getUserShiftOnDate(shifts, userId, selected) : undefined;

  async function handleDayAction(dateKey: string) {
    setMessage("");
    setSelected(dateKey);

    if (isAdmin || !userId) return;

    const existing = getUserShiftOnDate(shifts, userId, dateKey);
    if (existing?.status === "requested") {
      await onCancelRequest(existing.id);
      setMessage(t("shiftRequestCancelled"));
      return;
    }
    if (existing?.status === "approved") {
      setMessage(t("shiftAlreadyApproved"));
      return;
    }
    if (isDayFull(shifts, dateKey)) {
      setMessage(t("shiftDayFull"));
      return;
    }

    try {
      await onRequestDay(dateKey);
      setMessage(t("shiftRequestSent"));
    } catch {
      setMessage(t("shiftRequestError"));
    }
  }

  return (
    <div className="space-y-6">
      <div className="paper-card">
        <p className="mb-4 text-sm text-wood-dark/70">{t("shiftCalendarHint")}</p>
        <div className="mb-2 flex flex-wrap gap-4 text-xs text-wood-dark/60">
          <span>{t("shiftLimitMonThu")}</span>
          <span>{t("shiftLimitFriSun")}</span>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCurrent(new Date(year, month - 1, 1))}
            className="btn-secondary px-3 py-1.5 text-sm"
          >
            ‹
          </button>
          <h2 className="font-serif text-xl capitalize text-wood-deep">{monthLabel}</h2>
          <button
            type="button"
            onClick={() => setCurrent(new Date(year, month + 1, 1))}
            className="btn-secondary px-3 py-1.5 text-sm"
          >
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
            const dateKey = `${year}-${pad(month + 1)}-${pad(day)}`;
            const approved = countApprovedForDate(shifts, dateKey);
            const limit = getShiftLimit(dateKey);
            const full = approved >= limit;
            const mine = userId ? getUserShiftOnDate(shifts, userId, dateKey) : undefined;
            const isSelected = selected === dateKey;
            const isToday = dateKey === toDateKey(new Date());
            const pendingOnDay = getShiftsForDate(shifts, dateKey).some((s) => s.status === "requested");

            return (
              <button
                key={dateKey}
                type="button"
                disabled={busy}
                onClick={() => handleDayAction(dateKey)}
                className={`relative flex min-h-[4.5rem] flex-col items-center justify-start rounded-lg px-0.5 pt-1.5 text-sm transition disabled:opacity-50 ${
                  isSelected
                    ? "bg-wood-dark text-cream ring-2 ring-wood-dark"
                    : full
                      ? "bg-brick/10 text-wood-dark"
                      : mine?.status === "requested"
                        ? "bg-amber-50 text-wood-dark ring-1 ring-amber-300"
                        : mine?.status === "approved"
                          ? "bg-forest/10 text-wood-dark ring-1 ring-forest/40"
                          : isToday
                            ? "bg-wood-light/40 font-semibold text-wood-deep"
                            : "hover:bg-wood-light/20 text-wood-dark"
                }`}
              >
                <span className="font-medium">{day}</span>
                <span
                  className={`mt-1 text-[10px] leading-tight ${
                    isSelected ? "text-cream/80" : full ? "text-brick" : "text-wood-dark/55"
                  }`}
                >
                  {approved}/{limit}
                </span>
                {pendingOnDay && isAdmin && (
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-amber-500" title={t("shiftPendingDot")} />
                )}
              </button>
            );
          })}
        </div>

        {!isAdmin && (
          <p className="mt-4 text-xs text-wood-dark/60">{t("shiftClickHint")}</p>
        )}
        {message && <p className="mt-3 text-sm text-forest">{message}</p>}
      </div>

      {selected && (
        <div className="paper-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg text-wood-deep">
              {parseDateKey(selected).toLocaleDateString("cs-CZ", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </h3>
            <span className="text-sm text-wood-dark/60">
              {t("shiftCapacity", { count: selectedCount, max: selectedLimit })}
            </span>
          </div>

          {selectedApproved.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-medium text-wood-dark/70">{t("shiftOnDuty")}</h4>
              <ul className="space-y-1">
                {selectedApproved.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-wood-deep">{s.employeeName}</span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onRemove(s.id)}
                        className="text-xs text-brick underline"
                      >
                        {t("delete")}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {selectedApproved.length === 0 && (
            <p className="text-sm text-wood-dark/60">{t("shiftNoApproved")}</p>
          )}

          {isAdmin && selectedPending.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-medium text-wood-dark/70">{t("shiftPendingRequests")}</h4>
              <div className="space-y-3">
                {selectedPending.map((s) => (
                  <div key={s.id} className="rounded-lg border border-wood-light/30 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-wood-deep">{s.employeeName}</span>
                      <StatusBadge status={s.status} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={selectedCount >= selectedLimit}
                        onClick={() => onApprove(s.id)}
                        className="btn-primary px-3 py-1 text-xs disabled:opacity-40"
                      >
                        {t("approve")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onReject(s.id)}
                        className="rounded-lg border border-brick/40 px-3 py-1 text-xs text-brick"
                      >
                        {t("reject")}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(s.id)}
                        className="text-xs text-brick underline"
                      >
                        {t("delete")}
                      </button>
                    </div>
                    {selectedCount >= selectedLimit && (
                      <p className="mt-2 text-xs text-brick">{t("shiftDayFull")}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isAdmin && myShift && (
            <div className="rounded-lg border border-wood-light/30 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-wood-deep">{t("shiftMyRequest")}</span>
                <StatusBadge status={myShift.status} />
              </div>
              {myShift.status === "requested" && (
                <p className="mt-2 text-xs text-wood-dark/60">{t("shiftClickToCancel")}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
