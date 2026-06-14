import type { ShiftDoc } from "@/types/firestore";

export function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export function toDateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDateKey(key: string) {
  return new Date(`${key}T12:00:00`);
}

/** Po–Čt max 5, Pá–Ne max 7 */
export function getShiftLimit(dateKey: string): number {
  const day = parseDateKey(dateKey).getDay();
  if (day >= 1 && day <= 4) return 5;
  return 7;
}

export function countApprovedForDate(shifts: ShiftDoc[], dateKey: string) {
  return shifts.filter((s) => s.date === dateKey && s.status === "approved").length;
}

export function isDayFull(shifts: ShiftDoc[], dateKey: string) {
  return countApprovedForDate(shifts, dateKey) >= getShiftLimit(dateKey);
}

export function getUserShiftOnDate(shifts: ShiftDoc[], userId: string, dateKey: string) {
  return shifts.find(
    (s) =>
      s.userId === userId &&
      s.date === dateKey &&
      (s.status === "requested" || s.status === "approved")
  );
}

export function getShiftsForDate(shifts: ShiftDoc[], dateKey: string) {
  return shifts.filter((s) => s.date === dateKey && s.status !== "rejected");
}
