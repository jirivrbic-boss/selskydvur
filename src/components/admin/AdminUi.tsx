import type { ReservationStatus, ShiftStatus, InquiryStatus } from "@/types/firestore";

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-green-100 text-green-800",
  approved: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  rejected: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
  resolved: "bg-blue-100 text-blue-800",
  requested: "bg-amber-100 text-amber-800",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
        statusStyles[status] ?? "bg-wood-light/30 text-wood-dark"
      }`}
    >
      {status}
    </span>
  );
}

export const reservationStatuses: ReservationStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];

export const shiftStatuses: ShiftStatus[] = ["requested", "approved", "rejected"];
export const inquiryStatuses: InquiryStatus[] = ["pending", "resolved"];

export function AdminCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: number | string;
  hint?: string;
}) {
  return (
    <div className="paper-card p-5">
      <p className="text-sm text-wood-dark/60">{title}</p>
      <p className="mt-1 font-serif text-3xl text-wood-deep">{value}</p>
      {hint && <p className="mt-1 text-xs text-wood-dark/50">{hint}</p>}
    </div>
  );
}

export function AdminTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-wood-light/30 bg-cream">
      <table className="w-full min-w-[640px] text-left text-sm">{children}</table>
    </div>
  );
}
