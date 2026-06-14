export type UserRole = "admin" | "employee";

export type ReservationStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type ReservationType = "table" | "room" | "wedding" | "event";

export type ShiftStatus = "requested" | "approved" | "rejected";
export type InquiryStatus = "pending" | "resolved";

export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  createdAt?: unknown;
}

export interface ReservationDoc {
  id: string;
  type: ReservationType;
  name: string;
  email: string;
  phone: string;
  status: ReservationStatus;
  createdAt?: unknown;
  date?: string;
  time?: string;
  guests?: number;
  seating?: string;
  occasion?: string | null;
  checkIn?: string;
  checkOut?: string;
  arrival?: string;
  mealPlan?: string;
  details?: string | null;
}

export interface ShiftDoc {
  id: string;
  userId: string;
  employeeName: string;
  date: string;
  startTime?: string;
  endTime?: string;
  department?: string;
  status: ShiftStatus;
  note?: string;
}

export interface EventDoc {
  id: string;
  title: string;
  date: string;
  description?: string;
}

export interface InquiryDoc {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  status: InquiryStatus;
  createdAt?: unknown;
}

export interface ContentDoc {
  id: string;
  key: string;
  title: string;
  body: string;
  updatedAt?: unknown;
}
