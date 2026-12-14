import type { Localized } from "@/types/firestore";

export function localize(value: Localized | undefined, locale: string) {
  return value?.[locale as keyof Localized]?.trim() || value?.cs || "";
}
