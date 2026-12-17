"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/routing";
import { StatusBadge } from "@/components/admin/AdminUi";
import { StatsSection } from "@/components/admin/StatsSection";
import { useInbox } from "@/components/admin/InboxContext";
import { useAuth } from "@/contexts/AuthContext";
import { fetchStatus, type ServerStatus } from "@/lib/admin-api";
import { pragueNow } from "@/lib/dates";
import { hoursForDate, type Hours } from "@/lib/hours";
import { defaultPension } from "@/lib/pension-data";
import { describeDate, describeDetails, groupOf, startOf, typeNames } from "@/lib/reservation-groups";
import { useDocument } from "@/lib/use-firestore";

export function DashboardPanel() {
  const { profile, can, isOwner } = useAuth();
  const { reservations, messages, questions } = useInbox();
  const { data: hours, state: hoursState } = useDocument<Hours>("settings/hours");
  const today = hours?.week?.length === 7 ? hoursForDate({ week: hours.week, exceptions: hours.exceptions ?? [] }, pragueNow().date) : null;
  const of = (...types: string[]) => reservations.filter((r) => types.includes(r.type)).length;
  const name = profile?.displayName?.split(" ")[0];

  const tiles = [
    can("reservations") && (["/admin/rezervace/penzion", "Penzion", of("room")] as const),
    can("reservations") && (["/admin/rezervace/stoly", "Stoly", of("table")] as const),
    can("reservations") && (["/admin/rezervace/akce", "Svatby a akce", of("wedding", "event")] as const),
    can("messages") && (["/admin/zpravy", "Zprávy", messages.length] as const),
    can("faq") && (["/admin/dotazy", "Veřejné dotazy", questions.length] as const),
  ].filter((tile) => tile !== false);
  const next = [...reservations].sort((a, b) => startOf(a).localeCompare(startOf(b))).slice(0, 6);

  return (
    <div>
      <h1 className="pr-14 text-3xl font-semibold md:text-4xl">{name ? `Dobrý den, ${name}` : "Dobrý den"}</h1>
      {isOwner && <SetupCard />}

      {can("hours") && hoursState === "ready" && (
        <Link
          href="/admin/provozni-doba"
          className={`mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md p-5 text-cream ${today ? (today.closed ? "bg-brick" : "bg-forest") : "bg-wood-deep"}`}
        >
          <span className="font-serif text-2xl font-semibold">
            {today ? (today.closed ? "Dnes je zavřeno" : `Dnes je otevřeno ${today.open}–${today.close}`) : "Provozní doba ještě není vyplněná"}
          </span>
          <span className="font-semibold underline underline-offset-4">{today ? "Změnit" : "Vyplnit"}</span>
        </Link>
      )}

      {tiles.length > 0 && (
        <>
          <h2 className="mb-3 mt-10 text-2xl font-semibold">Čeká na vás</h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {tiles.map(([href, label, value]) => (
              <li key={href}>
                <Link href={href} className={`block h-full rounded-md border-2 p-4 transition-[border-color,transform] hover:border-wood-deep active:scale-[0.98] ${value ? "border-ochre bg-ochre-light" : "border-transparent bg-cream"}`}>
                  <span className={`block font-serif text-4xl font-semibold ${value ? "text-brick" : "text-wood"}`}>{value}</span>
                  <span className="mt-1 block leading-snug">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {next.length > 0 && (
        <>
          <h2 className="mb-3 mt-10 text-2xl font-semibold">Nejbližší žádosti</h2>
          <ul className="space-y-2">
            {next.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/rezervace/${groupOf(r.type)}`} className="paper-card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-wood-deep">
                  <span>
                    <span className="block font-serif text-xl font-semibold">{typeNames[r.type]}, {describeDate(r)}</span>
                    <span className="block text-wood-dark">{[r.name, ...describeDetails(r, defaultPension.rooms)].join(", ")}</span>
                  </span>
                  <StatusBadge status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mb-3 mt-10 text-2xl font-semibold">Rychle upravit</h2>
      <div className="flex flex-wrap gap-3">
        {can("news") && <Link href="/admin/aktuality" className="btn-secondary btn-small">Napsat aktualitu</Link>}
        {can("prices") && <Link href="/admin/cenik" className="btn-secondary btn-small">Změnit ceny</Link>}
        {can("texts") && <Link href="/admin/texty" className="btn-secondary btn-small">Upravit texty webu</Link>}
        {can("calendar") && <Link href="/admin/kalendar" className="btn-secondary btn-small">Zabrat den v kalendáři</Link>}
      </div>

      <StatsSection />
    </div>
  );
}

/** Zmizí, jakmile je všechno zapojené. */
function SetupCard() {
  const [status, setStatus] = useState<ServerStatus | null>(null);
  useEffect(() => {
    fetchStatus().then(setStatus).catch(console.warn);
  }, []);
  if (!status || (status.database && status.mail && status.ai)) return null;

  const rows = [
    [status.database, "Databáze", "bez ní nefungují formuláře ani schvalování rezervací"],
    [status.mail, "Pošta", "bez ní neodcházejí ani nechodí e-maily"],
    [status.ai, "Umělá inteligence", "bez ní nejsou návrhy odpovědí, překlady ani chat"],
  ] as const;
  return (
    <section className="mt-6 rounded-md border-2 border-brick bg-cream p-5">
      <h2 className="text-2xl font-semibold">Co zbývá zapojit</h2>
      <ul className="mt-3 space-y-1.5">
        {rows.map(([ok, name, why]) => (
          <li key={name}>
            <strong className={ok ? "text-forest" : "text-brick"}>{name}: {ok ? "zapojeno" : "chybí"}</strong>
            {!ok && `, ${why}`}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-wood-dark">Postup krok za krokem je v souboru NASTAVENI.md ve složce projektu.</p>
    </section>
  );
}
