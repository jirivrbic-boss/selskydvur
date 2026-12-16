"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MonthCalendar } from "@/components/calendar/MonthCalendar";
import { Stepper } from "@/components/ui/Stepper";
import { HoneyPot } from "@/components/ui/HoneyPot";
import { PrivacyNote } from "@/components/ui/PrivacyNote";
import { addDays, formatDay, nightsBetween, pragueNow } from "@/lib/dates";
import { bookingBlocked, hoursForDate, isClosed, tableTimes } from "@/lib/hours";
import { localize } from "@/lib/localized";
import { freeForStay, freeRooms } from "@/lib/occupancy";
import { useCalendarData } from "@/lib/use-calendar-data";
import { useSend } from "@/lib/use-send";
import type { ReservationType } from "@/types/firestore";

const steps = ["type", "date", "details", "contact"] as const;
type Step = (typeof steps)[number];

const typeParams: Record<string, ReservationType> = { stul: "table", pokoj: "room", svatba: "wedding", akce: "event" };

const initial = {
  type: null as ReservationType | null,
  date: "",
  time: "",
  checkIn: "",
  checkOut: "",
  guests: 2,
  seating: "inside",
  occasion: "",
  roomTypeId: "",
  rooms: 1,
  arrival: "15:00",
  mealPlan: "breakfast",
  details: "",
  name: "",
  email: "",
  phone: "",
};

/** Odkazy z webu předvyplní druh i den: /rezervace?typ=pokoj&datum=2027-05-01 */
function fromUrl(): typeof initial {
  const params = new URLSearchParams(window.location.search);
  const type = typeParams[params.get("typ") ?? ""] ?? null;
  const date = params.get("datum") ?? "";
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= pragueNow().date ? date : "";
  return {
    ...initial,
    type,
    guests: type === "wedding" || type === "event" ? 30 : 2,
    ...(type === "room" ? { checkIn: valid } : { date: valid }),
  };
}

export function ReservationWizard() {
  const t = useTranslations("reservation");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { data } = useCalendarData();
  const { send, status, error, reset } = useSend("/api/reservations");
  const [form, setForm] = useState(fromUrl);
  const [step, setStep] = useState<Step>(() => (fromUrl().type ? "date" : "type"));
  const [incomplete, setIncomplete] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  const set = (change: Partial<typeof form>) => {
    setIncomplete(false);
    setForm((prev) => ({ ...prev, ...change }));
  };

  useEffect(() => {
    if (mounted.current) top.current?.scrollIntoView({ block: "start" });
    mounted.current = true;
  }, [step, status]);

  const today = pragueNow().date;
  const isEvent = form.type === "wedding" || form.type === "event";
  const isRoom = form.type === "room";
  const rooms = data?.rooms ?? [];
  const room = rooms.find((r) => r.id === form.roomTypeId);
  const times = data?.hours && form.date ? tableTimes(hoursForDate(data.hours, form.date)) : [];
  const blocked = (key: string) => Boolean(data?.events.some((e) => e.date === key && e.blocks));
  const closed = (key: string) => isClosed(data?.hours, key, "restaurant");
  const pensionClosed = (key: string) => isClosed(data?.hours, key, "pension");
  const eventsClosed = (key: string) => isClosed(data?.hours, key, "events");
  const stayHitsClosed = Boolean(form.checkIn && form.checkOut && nightsBetween(form.checkIn, form.checkOut).some(pensionClosed));
  const freeInStay = room && form.checkIn && form.checkOut ? freeForStay(room, data!.stays, form.checkIn, form.checkOut) : null;

  const complete: Record<Step, boolean> = {
    type: form.type !== null,
    date: isRoom
      ? Boolean(form.checkIn && form.checkOut) && !stayHitsClosed
      : Boolean(form.date && (form.type !== "table" || form.time)) && !(isEvent && (blocked(form.date) || eventsClosed(form.date))),
    details: isRoom ? Boolean(form.roomTypeId) : !isEvent || form.details.trim().length > 4,
    contact: true,
  };

  function go(to: Step) {
    const target = steps.indexOf(to);
    const gap = steps.slice(0, target).find((s) => !complete[s]);
    setIncomplete(Boolean(gap));
    setStep(gap ?? to);
  }
  const next = () => go(steps[steps.indexOf(step) + 1]);
  const back = () => setStep(steps[steps.indexOf(step) - 1]);

  function pickType(type: ReservationType) {
    // Změna druhu nesmí nechat viset termín nebo počty, které k novému druhu nepatří.
    if (type !== form.type) {
      const keep = { name: form.name, email: form.email, phone: form.phone };
      setForm({ ...initial, ...keep, type, guests: type === "wedding" || type === "event" ? 30 : 2 });
    }
    setIncomplete(false);
    setStep("date");
  }

  function pickStay(key: string) {
    if (!form.checkIn || form.checkOut || key <= form.checkIn) set({ checkIn: key, checkOut: "" });
    else set({ checkOut: key });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { type, name, email, phone, details, guests } = form;
    const terms = isRoom
      ? { checkIn: form.checkIn, checkOut: form.checkOut, roomTypeId: form.roomTypeId, rooms: form.rooms, arrival: form.arrival || null, mealPlan: form.mealPlan }
      : type === "table"
        ? { date: form.date, time: form.time, seating: form.seating, occasion: form.occasion || null }
        : { date: form.date };
    const website = new FormData(e.currentTarget).get("website");
    await send({ type, name, email, phone, details: details || null, guests, ...terms, locale, website });
  }

  if (status === "done") {
    return (
      <div ref={top} className="scroll-mt-28">
        <div className="arch mx-auto h-56 max-w-md border-ochre !bg-forest">
          <div className="flex h-full items-center justify-center pt-8">
            <svg viewBox="0 0 24 24" className="h-24 w-24 text-cream" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l5 5L20 7" />
            </svg>
          </div>
          <span className="gate gate-left" />
          <span className="gate gate-right" />
        </div>
        <div role="status" className="border-t-[14px] border-wood-deep pt-8 text-center">
          <h2 className="section-title">{t("doneTitle")}</h2>
          <p className="mt-4 text-lg">{t("doneText", { email: form.email })}</p>
          <p className="mt-2 text-lg text-wood-dark">{t("doneStep")}</p>
          <button
            type="button"
            className="btn-secondary mt-8"
            onClick={() => {
              setForm({ ...initial, name: form.name, email: form.email, phone: form.phone });
              setStep("type");
              reset();
            }}
          >
            {t("another")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={top} className="scroll-mt-28">
      <ol className="mb-8 grid grid-cols-4 gap-2">
        {steps.map((s, i) => {
          const current = steps.indexOf(step);
          return (
            <li key={s} className="flex items-start">
              <button
                type="button"
                onClick={() => go(s)}
                disabled={i > current}
                aria-current={s === step ? "step" : undefined}
                className="w-full cursor-pointer text-left disabled:cursor-default"
              >
                <span className={`block h-2 rounded-full transition-colors duration-300 ${i <= current ? "bg-olive" : "bg-paper-dark"}`} />
                <span className={`mt-2 block text-sm sm:text-base ${s === step ? "font-semibold" : "text-wood-dark max-sm:sr-only"}`}>
                  {t(`steps.${s}`)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div key={step} className="rise-in">
        {step === "type" && (
          <div className="grid gap-3 sm:grid-cols-2">
            {(["table", "room", "wedding", "event"] as const).map((type) => (
              <button key={type} type="button" onClick={() => pickType(type)} aria-pressed={form.type === type} className="choice">
                <span className="font-serif text-2xl font-semibold">{t(`types.${type}`)}</span>
                <span className="mt-1 block text-wood-dark">{t(`types.${type}Hint`)}</span>
              </button>
            ))}
          </div>
        )}

        {step === "date" && (
          <div className="max-w-xl">
            {isEvent && <p className="mb-5 rounded-md bg-ochre-light p-4">{t("weddingNote")}</p>}
            <h2 className="mb-4 text-2xl font-semibold">
              {!isRoom ? t("pickDate") : !form.checkIn || form.checkOut ? t("pickArrival") : t("pickDeparture")}
            </h2>
            <MonthCalendar
              initial={form.checkIn || form.date}
              onSelect={(key) => (isRoom ? pickStay(key) : set({ date: key, time: "" }))}
              day={(key) => {
                if (key < today) return { disabled: true, tone: "muted" };
                if (isRoom) {
                  if (key === form.checkIn || key === form.checkOut) return { tone: "selected" };
                  // Den odjezdu smí padnout na zavřený den, noc v něm ne.
                  const arriving = !form.checkIn || Boolean(form.checkOut) || key <= form.checkIn;
                  if (pensionClosed(key) && arriving) return { disabled: true, tone: "closed", hint: bookingBlocked(data?.hours, key, "pension") ? t("noBooking") : t("closedPension") };
                  if (form.checkOut && key > form.checkIn && key < form.checkOut) return { tone: "range" };
                  const free = rooms.reduce((sum, r) => sum + freeRooms(r, data!.stays, key), 0);
                  return data && free === 0 ? { tone: "taken", hint: t("freeCount", { count: 0 }) } : {};
                }
                if (isEvent && blocked(key)) return { disabled: true, tone: "taken", hint: t("dayTaken") };
                if (isEvent && eventsClosed(key)) return { disabled: true, tone: bookingBlocked(data?.hours, key, "events") ? "taken" : "closed", hint: bookingBlocked(data?.hours, key, "events") ? t("noBooking") : t("closedEvents") };
                if (form.type === "table" && closed(key)) return { disabled: true, tone: "closed", hint: bookingBlocked(data?.hours, key, "restaurant") ? t("noBooking") : t("closedDay") };
                return { tone: key === form.date ? "selected" : "free" };
              }}
            />
            {isEvent && form.date && blocked(form.date) && <p className="mt-4 font-semibold text-brick">{t("dayTaken")}</p>}
            {stayHitsClosed && <p className="mt-4 font-semibold text-brick">{t("closedPension")}</p>}
            {isRoom && form.checkIn && form.checkOut && (
              <p className="mt-4 text-lg font-semibold">
                {formatDay(form.checkIn, locale)} – {formatDay(form.checkOut, locale)},{" "}
                {t("nights", { count: nightsBetween(form.checkIn, form.checkOut).length })}
              </p>
            )}
            {form.type === "table" && form.date && (
              <div className="rise-in mt-6">
                <h2 className="mb-3 text-2xl font-semibold">{t("pickTime")}</h2>
                {times.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {times.map((time) => (
                      <button key={time} type="button" onClick={() => set({ time })} aria-pressed={form.time === time} className="chip tabular-nums">
                        {time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="time"
                    aria-label={t("time")}
                    value={form.time}
                    onChange={(e) => set({ time: e.target.value })}
                    className="field-input w-40"
                  />
                )}
              </div>
            )}
          </div>
        )}

        {step === "details" && (
          <div className="space-y-7">
            {isRoom && (
              <fieldset>
                <legend className="field-label">{t("roomType")}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {rooms.map((r) => {
                    const free = freeForStay(r, data!.stays, form.checkIn, form.checkOut || addDays(form.checkIn, 1));
                    return (
                      <button key={r.id} type="button" onClick={() => set({ roomTypeId: r.id })} aria-pressed={form.roomTypeId === r.id} className="choice">
                        <span className="font-serif text-xl font-semibold">{localize(r.name, locale)}</span>
                        <span className="mt-1 flex justify-between gap-3 text-wood-dark">
                          {t("beds", { count: r.beds })}
                          <span className={free ? "text-forest" : "text-brick"}>{t("freeCount", { count: free })}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="flex flex-wrap gap-x-10 gap-y-5">
              <Stepper
                label={t("guests")}
                value={form.guests}
                min={1}
                max={isEvent ? 300 : 60}
                step={isEvent ? 5 : 1}
                onChange={(guests) => set({ guests })}
              />
              {isRoom && <Stepper label={t("roomCount")} value={form.rooms} min={1} max={room?.count ?? 11} onChange={(rooms) => set({ rooms })} />}
            </div>

            {room && freeInStay !== null && freeInStay < form.rooms && <p className="rounded-md bg-ochre-light p-4">{t("partlyFull")}</p>}
            {room && form.guests > room.beds * form.rooms && (
              <p className="rounded-md bg-ochre-light p-4">{t("tooManyGuests", { count: room.beds * form.rooms })}</p>
            )}

            {isRoom && (
              <>
                <Options
                  label={t("mealPlan")}
                  value={form.mealPlan}
                  onChange={(mealPlan) => set({ mealPlan })}
                  options={[["breakfast", t("mealBreakfast")], ["halfBoard", t("mealHalfBoard")], ["none", t("mealNone")]]}
                />
                <Field id="arrival" label={t("arrival")}>
                  <input id="arrival" type="time" value={form.arrival} onChange={(e) => set({ arrival: e.target.value })} className="field-input w-40" />
                </Field>
              </>
            )}
            {form.type === "table" && (
              <>
                <Options
                  label={t("seating")}
                  value={form.seating}
                  onChange={(seating) => set({ seating })}
                  options={[["inside", t("seatingInside")], ["outside", t("seatingOutside")]]}
                />
                <Field id="occasion" label={t("occasion")}>
                  <input id="occasion" maxLength={120} value={form.occasion} placeholder={t("occasionPlaceholder")} onChange={(e) => set({ occasion: e.target.value })} className="field-input" />
                </Field>
              </>
            )}
            <Field id="details" label={isEvent ? t("messageEvent") : t("message")}>
              <textarea id="details" rows={4} maxLength={3000} value={form.details} onChange={(e) => set({ details: e.target.value })} className="field-input" />
            </Field>
          </div>
        )}

        {step === "contact" && (
          <form onSubmit={submit} className="relative space-y-5">
            <dl className="flex flex-wrap gap-x-8 gap-y-3 rounded-md bg-paper p-5">
              <Fact label={t("summary")}>{form.type && t(`types.${form.type}`)}</Fact>
              {isRoom ? (
                <>
                  <Fact label={t("checkIn")}>{formatDay(form.checkIn, locale)}</Fact>
                  <Fact label={t("checkOut")}>{formatDay(form.checkOut, locale)}</Fact>
                  <Fact label={t("roomType")}>{room && `${form.rooms}× ${localize(room.name, locale)}`}</Fact>
                </>
              ) : (
                <Fact label={t("date")}>{[formatDay(form.date, locale), form.time].filter(Boolean).join(" ")}</Fact>
              )}
              <Fact label={t("guests")}>{form.guests}</Fact>
            </dl>
            <Field id="name" label={t("name")}>
              <input id="name" required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={(e) => set({ name: e.target.value })} className="field-input" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="email" label={t("email")}>
                <input id="email" type="email" required maxLength={150} autoComplete="email" value={form.email} onChange={(e) => set({ email: e.target.value })} className="field-input" />
              </Field>
              <Field id="phone" label={t("phone")}>
                <input id="phone" type="tel" required pattern="[+0-9 \/\(\)\-]{6,30}" autoComplete="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} className="field-input" />
              </Field>
            </div>
            <HoneyPot />
            <p className="text-wood-dark">{tCommon("responseTime")}</p>
            <PrivacyNote />
            {error && <p role="alert" className="rounded-md bg-brick/10 p-4 font-semibold text-brick">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={back} className="btn-secondary">{t("back")}</button>
              <button type="submit" disabled={status === "sending"} className="btn-primary flex-1 disabled:opacity-60 sm:flex-none">
                {status === "sending" ? tCommon("sending") : t("submit")}
              </button>
            </div>
          </form>
        )}
      </div>

      {(step === "date" || step === "details") && (
        <div className="mt-8">
          {incomplete && <p role="alert" className="mb-4 font-semibold text-brick">{step === "details" && isRoom ? t("pickRoom") : t("fillIn")}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={back} className="btn-secondary">{t("back")}</button>
            <button type="button" onClick={next} className="btn-primary flex-1 sm:flex-none">{t("next")}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      {children}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-wood-dark">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}

function Options({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (value: string) => void }) {
  return (
    <fieldset>
      <legend className="field-label">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, text]) => (
          <button key={id} type="button" onClick={() => onChange(id)} aria-pressed={value === id} className="chip">
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
