"use client";

import { useState, FormEvent } from "react";
import { useTranslations } from "next-intl";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";

type Tab = "restaurant" | "pension" | "wedding";

export function ReservationTabs() {
  const t = useTranslations("reservation");
  const [tab, setTab] = useState<Tab>("restaurant");

  const tabs: { id: Tab; label: string }[] = [
    { id: "restaurant", label: t("tabs.restaurant") },
    { id: "pension", label: t("tabs.pension") },
    { id: "wedding", label: t("tabs.wedding") },
  ];

  return (
    <div>
      <div className="mx-auto mb-8 flex max-w-2xl flex-wrap justify-center gap-2">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
              tab === id
                ? "bg-wood-dark text-cream shadow-md"
                : "border border-wood-light/40 bg-cream text-wood-dark hover:bg-wood-light/20"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "restaurant" && <RestaurantForm />}
      {tab === "pension" && <PensionForm />}
      {tab === "wedding" && <WeddingForm />}
    </div>
  );
}

function RestaurantForm() {
  const t = useTranslations("reservation");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const fd = new FormData(e.currentTarget);
    try {
      await addDoc(collection(getFirebaseDb(), "reservations"), {
        type: "table",
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        date: fd.get("date"),
        time: fd.get("time"),
        guests: Number(fd.get("guests")),
        seating: fd.get("seating"),
        occasion: fd.get("occasion") || null,
        details: fd.get("message") || null,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setStatus("success");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <FormShell status={status} onSubmit={handleSubmit} submitLabel={t("submit")} messages={t}>
      <ContactFields t={t} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="date" label={t("date")} name="date" type="date" required />
        <Field id="time" label={t("time")} name="time" type="time" required />
      </div>
      <Field id="guests" label={t("guests")} name="guests" type="number" min={1} required />
      <div>
        <label className="mb-1 block text-sm font-medium text-wood-dark">{t("seating")}</label>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2">
            <input type="radio" name="seating" value="inside" required defaultChecked className="accent-wood-dark" />
            {t("seatingInside")}
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="seating" value="outside" required className="accent-wood-dark" />
            {t("seatingOutside")}
          </label>
        </div>
      </div>
      <Field id="occasion" label={t("occasion")} name="occasion" placeholder={t("occasionPlaceholder")} />
      <MessageField t={t} />
    </FormShell>
  );
}

function PensionForm() {
  const t = useTranslations("reservation");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const fd = new FormData(e.currentTarget);
    try {
      await addDoc(collection(getFirebaseDb(), "reservations"), {
        type: "room",
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        checkIn: fd.get("checkIn"),
        checkOut: fd.get("checkOut"),
        guests: Number(fd.get("guests")),
        arrival: fd.get("arrival"),
        mealPlan: fd.get("mealPlan"),
        details: fd.get("message") || null,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setStatus("success");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <FormShell status={status} onSubmit={handleSubmit} submitLabel={t("submit")} messages={t}>
      <ContactFields t={t} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="checkIn" label={t("checkIn")} name="checkIn" type="date" required />
        <Field id="checkOut" label={t("checkOut")} name="checkOut" type="date" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="guests" label={t("guests")} name="guests" type="number" min={1} required />
        <Field id="arrival" label={t("arrival")} name="arrival" type="time" required />
      </div>
      <div>
        <label htmlFor="mealPlan" className="mb-1 block text-sm font-medium text-wood-dark">
          {t("mealPlan")}
        </label>
        <select
          id="mealPlan"
          name="mealPlan"
          required
          className="field-input"
        >
          <option value="breakfast">{t("mealBreakfast")}</option>
          <option value="halfBoard">{t("mealHalfBoard")}</option>
          <option value="none">{t("mealNone")}</option>
        </select>
      </div>
      <MessageField t={t} />
    </FormShell>
  );
}

function WeddingForm() {
  const t = useTranslations("reservation");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const fd = new FormData(e.currentTarget);
    try {
      await addDoc(collection(getFirebaseDb(), "reservations"), {
        type: "wedding",
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        date: fd.get("date"),
        guests: Number(fd.get("guests")),
        details: fd.get("message"),
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setStatus("success");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <FormShell status={status} onSubmit={handleSubmit} submitLabel={t("submitWedding")} messages={t}>
      <p className="rounded-lg bg-brick/10 p-3 text-sm text-wood-dark">{t("weddingNote")}</p>
      <ContactFields t={t} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="date" label={t("preferredDate")} name="date" type="date" required />
        <Field id="guests" label={t("guests")} name="guests" type="number" min={1} required />
      </div>
      <MessageField t={t} required />
    </FormShell>
  );
}

function ContactFields({ t }: { t: ReturnType<typeof useTranslations<"reservation">> }) {
  return (
    <>
      <Field id="name" label={t("name")} name="name" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="email" label={t("email")} name="email" type="email" required />
        <Field id="phone" label={t("phone")} name="phone" type="tel" required />
      </div>
    </>
  );
}

function MessageField({
  t,
  required,
}: {
  t: ReturnType<typeof useTranslations<"reservation">>;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor="message" className="mb-1 block text-sm font-medium text-wood-dark">
        {t("message")}
      </label>
      <textarea id="message" name="message" rows={4} required={required} className="field-input" />
    </div>
  );
}

function FormShell({
  children,
  status,
  onSubmit,
  submitLabel,
  messages: t,
}: {
  children: React.ReactNode;
  status: "idle" | "loading" | "success" | "error";
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  messages: ReturnType<typeof useTranslations<"reservation">>;
}) {
  return (
    <form onSubmit={onSubmit} className="paper-card mx-auto max-w-xl space-y-4">
      {children}
      <button type="submit" disabled={status === "loading"} className="btn-primary w-full disabled:opacity-60">
        {status === "loading" ? "…" : submitLabel}
      </button>
      {status === "success" && (
        <p className="rounded-lg bg-forest/10 p-3 text-center text-sm text-forest">{t("success")}</p>
      )}
      {status === "error" && (
        <p className="rounded-lg bg-brick/10 p-3 text-center text-sm text-brick">{t("error")}</p>
      )}
    </form>
  );
}

function Field({
  id,
  label,
  name,
  type = "text",
  required,
  min,
  placeholder,
}: {
  id: string;
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  min?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-wood-dark">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        min={min}
        placeholder={placeholder}
        className="field-input"
      />
    </div>
  );
}
