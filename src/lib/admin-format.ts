export { formatDay } from "@/lib/dates";

/** Firestore Timestamp → místní datum a čas; u chybějící hodnoty prázdný text. */
export function formatTimestamp(value: unknown, locale = "cs") {
  if (!value || typeof value !== "object" || !("toDate" in value)) return "";
  return (value as { toDate: () => Date }).toDate().toLocaleString(locale, {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
