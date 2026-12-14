import type { Locale } from "@/i18n/config";

/** Text v jazycích webu. Čeština je povinná, ostatní se při chybějícím překladu nahradí češtinou. */
export type Localized = { cs: string } & Partial<Record<Locale, string>>;

export const permissions = [
  "reservations",
  "messages",
  "faq",
  "hours",
  "news",
  "calendar",
  "prices",
  "texts",
] as const;
export type Permission = (typeof permissions)[number];

export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
  role: "owner" | "admin" | (string & {});
  permissions?: Permission[];
}

export type ReservationStatus = "pending" | "offered" | "confirmed" | "completed" | "cancelled";
export type ReservationType = "table" | "room" | "wedding" | "event";

/** Údaje, které může správce upravit nebo nabídnout jinak. */
export interface ReservationTerms {
  date?: string | null;
  time?: string | null;
  guests?: number;
  seating?: string | null;
  occasion?: string | null;
  checkIn?: string | null;
  checkOut?: string | null;
  arrival?: string | null;
  mealPlan?: string | null;
  roomTypeId?: string | null;
  rooms?: number | null;
}

export interface MailLogEntry {
  at: string;
  subject: string;
  body: string;
  sent: boolean;
}

export interface ReservationDoc extends ReservationTerms {
  id: string;
  type: ReservationType;
  name: string;
  email: string;
  phone: string;
  status: ReservationStatus;
  locale?: Locale;
  details?: string | null;
  source?: "web" | "admin";
  offer?: { terms: ReservationTerms; token: string; at: string } | null;
  mails?: MailLogEntry[];
  createdAt?: unknown;
}

export interface Draft {
  subject: string;
  body: string;
  /** Co by si měl správce ověřit, než odpověď odešle. */
  checks: string[];
  agent: string;
}

export interface InquiryDoc {
  id: string;
  source?: "form" | "email";
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  locale?: Locale;
  category?: string;
  status: "pending" | "resolved";
  draft?: Draft | null;
  reply?: { subject: string; body: string; at: string } | null;
  messageId?: string;
  createdAt?: unknown;
}

export const faqCategories = ["pension", "restaurant", "events", "surroundings", "other"] as const;
export type FaqCategory = (typeof faqCategories)[number];

/** Dotaz od návštěvníka, vidí ho jen správce. */
export interface QuestionDoc {
  id: string;
  question: string;
  name?: string;
  email?: string;
  locale: Locale;
  category: FaqCategory;
  status: "pending";
  draft?: { question: Localized; answer: Localized; checks: string[] } | null;
  createdAt?: unknown;
}

/** Zveřejněný dotaz s odpovědí. */
export interface FaqDoc {
  id: string;
  question: Localized;
  answer: Localized;
  category: FaqCategory;
  date: string;
}

export interface NewsDoc {
  id: string;
  title: Localized;
  body: Localized;
  date: string;
  published: boolean;
  pinned: boolean;
}

export interface EventDoc {
  id: string;
  title: string;
  date: string;
  description?: string;
  kind?: "public" | "wedding" | "private";
  /** Den je zabraný, nejde na něj poptat svatbu ani akci. */
  blocks?: boolean;
  reservationId?: string;
}

/** Obsazenost pokojů bez osobních údajů, aby ji mohl číst veřejný kalendář. */
export interface StayDoc {
  id: string;
  from: string;
  to: string;
  roomTypeId: string;
  rooms: number;
}
