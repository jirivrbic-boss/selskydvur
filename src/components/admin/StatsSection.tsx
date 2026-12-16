"use client";

import { useEffect, useState, type ReactNode } from "react";
import { adminGet } from "@/lib/admin-api";
import { trackedPages, trafficSources } from "@/lib/stats";
import { typeNames } from "@/lib/reservation-groups";

interface Count {
  key: string;
  count: number;
}
interface Pair {
  now: number;
  before: number;
}
interface Stats {
  measuredSince: string | null;
  days: { date: string; visits: number; views: number }[];
  visits: Pair;
  views: Pair;
  pages: Count[];
  sources: Count[];
  devices: Count[];
  locales: Count[];
  reservations: Pair & {
    byType: { now: Record<string, number>; before: Record<string, number> };
    months: { month: string; total: number; confirmed: number }[];
    decided: number;
    confirmed: number;
    waitingLong: number;
  };
  messages: Pair | null;
  subscribers: number;
}

const BAR = "#5d7020";
const BAR_HOVER = "#46561a";
const number = (n: number) => n.toLocaleString("cs-CZ");
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const change = ({ now, before }: Pair) => (before ? Math.round(((now - before) / before) * 100) : null);
const dayLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString("cs-CZ", { weekday: "short", day: "numeric", month: "numeric" });
const monthLabel = (month: string, long = false) =>
  new Date(`${month}-15T12:00:00`).toLocaleDateString("cs-CZ", long ? { month: "long", year: "numeric" } : { month: "short" });
const localeNames: Record<string, string> = { cs: "česky", de: "německy", en: "anglicky" };

type Verdict = { kind: "good" | "bad" | "info"; text: string };

/** Z čísel poskládá věty: co jde dobře, na co se podívat a co je dobré vědět. */
function verdicts(s: Stats): Verdict[] {
  const out: Verdict[] = [];
  const visits = change(s.visits);
  if (visits !== null && s.visits.before >= 20) {
    if (visits >= 10) out.push({ kind: "good", text: `Návštěvnost roste: o ${visits} % víc návštěv než předchozích 30 dní.` });
    else if (visits <= -10)
      out.push({ kind: "bad", text: `Návštěvnost klesla o ${-visits} % proti předchozím 30 dnům. Pomůže nová aktualita nebo příspěvek na Facebooku s odkazem na web.` });
    else out.push({ kind: "info", text: `Návštěvnost je stejná jako předchozích 30 dní (${visits > 0 ? "+" : ""}${visits} %).` });
  }

  const requests = change(s.reservations);
  if (requests !== null && s.reservations.before >= 3) {
    if (requests >= 10) out.push({ kind: "good", text: `Přišlo o ${requests} % víc žádostí o rezervaci než předchozích 30 dní.` });
    else if (requests <= -10)
      out.push({ kind: "bad", text: `Žádostí o rezervaci je o ${-requests} % méně než předchozích 30 dní. Zkontrolujte, jestli jsou ceny a volné termíny aktuální.` });
  }

  if (s.visits.now >= 50) {
    const rate = (s.reservations.now / s.visits.now) * 100;
    const shown = rate.toLocaleString("cs-CZ", { maximumFractionDigits: 1 });
    if (rate >= 2) out.push({ kind: "good", text: `Ze 100 návštěv webu přijde ${shown} žádosti o rezervaci. To je dobrý poměr.` });
    else out.push({ kind: "bad", text: `Ze 100 návštěv přijde jen ${shown} žádosti o rezervaci. Lidé web vidí, ale nerezervují. Pomůže výraznější tlačítko Rezervovat a aktuální fotky.` });
  }

  if (s.reservations.waitingLong > 0) {
    out.push({ kind: "bad", text: `${s.reservations.waitingLong} ${s.reservations.waitingLong === 1 ? "žádost čeká" : "žádostí čeká"} na odpověď déle než 2 dny. Hosté pak často rezervují jinde.` });
  } else if (s.reservations.now > 0) {
    out.push({ kind: "good", text: "Na všechny žádosti odpovídáte do 2 dnů." });
  }

  if (s.reservations.decided >= 5) {
    const rate = percent(s.reservations.confirmed, s.reservations.decided);
    if (rate >= 70) out.push({ kind: "good", text: `Za poslední 3 měsíce jste potvrdili ${rate} % vyřízených žádostí.` });
    else out.push({ kind: "bad", text: `Za poslední 3 měsíce jste potvrdili jen ${rate} % vyřízených žádostí. Když termín nejde, nabídněte náhradní, hosté ho často vezmou.` });
  }

  const entries = s.sources.reduce((n, x) => n + x.count, 0);
  if (entries >= 50) {
    const search = s.sources.filter((x) => ["google", "seznam", "bing", "maps"].includes(x.key)).reduce((n, x) => n + x.count, 0);
    const share = percent(search, entries);
    if (share >= 40) out.push({ kind: "good", text: `${share} % lidí vás najde přes Google, Seznam nebo mapy. Ve vyhledávání jste dobře vidět.` });
    else if (share < 20) out.push({ kind: "bad", text: `Z vyhledávačů a map přichází jen ${share} % lidí. Pomůže vyplněný profil na Google Mapách a Mapy.cz s odkazem na web a fotkami.` });
    const top = s.sources[0];
    if (top) out.push({ kind: "info", text: `Nejvíc lidí přichází: ${trafficSources[top.key as keyof typeof trafficSources] ?? top.key} (${percent(top.count, entries)} %).` });
  }

  const devices = s.devices.reduce((n, x) => n + x.count, 0);
  const mobile = s.devices.find((x) => x.key === "mobile")?.count ?? 0;
  if (devices >= 20) out.push({ kind: "info", text: `${percent(mobile, devices)} % návštěv je z mobilu.` });
  const page = s.pages.find((p) => p.key !== "home");
  if (page) out.push({ kind: "info", text: `Hned po úvodu si lidé nejvíc prohlížejí stránku ${trackedPages[page.key as keyof typeof trackedPages] ?? page.key}.` });
  if (s.subscribers) out.push({ kind: "info", text: `Newsletter odebírá ${number(s.subscribers)} ${s.subscribers === 1 ? "člověk" : s.subscribers < 5 ? "lidé" : "lidí"}.` });
  return out;
}

/** Sekce „Jak si vedeme“ na Přehledu. */
export function StatsSection() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    adminGet<Stats>("stats").then(setStats).catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="mt-10 text-wood-dark">Statistiky se teď nepodařilo načíst.</p>;
  if (!stats) return <p className="mt-10 animate-pulse text-wood-dark">Počítám statistiky…</p>;

  const list = verdicts(stats);
  const groups = [
    ["good", "Co jde dobře", "✓", "text-forest"],
    ["bad", "Na co se podívat", "!", "text-brick"],
    ["info", "Dobré vědět", "i", "text-wood"],
  ] as const;
  const visitsShown = stats.days.some((d) => d.visits || d.views);

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold">Jak si vedeme</h2>
      <p className="mt-1 text-wood-dark">
        Posledních 30 dní proti 30 dnům předtím.
        {stats.measuredSince ? ` Návštěvnost měříme od ${new Date(`${stats.measuredSince}T12:00:00`).toLocaleDateString("cs-CZ")}.` : " Návštěvnost se začne počítat od dnešního nasazení webu."}
      </p>

      <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Návštěvy webu" pair={stats.visits} />
        <Kpi label="Zobrazené stránky" pair={stats.views} />
        <Kpi label="Žádosti o rezervaci z webu" pair={stats.reservations} />
        {stats.messages ? <Kpi label="Zprávy od hostů" pair={stats.messages} /> : <Kpi label="Odběratelé newsletteru" pair={{ now: stats.subscribers, before: stats.subscribers }} />}
      </ul>

      {list.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {groups.map(([kind, title, icon, color]) => {
            const items = list.filter((v) => v.kind === kind);
            if (!items.length) return null;
            return (
              <div key={kind} className="paper-card p-4">
                <h3 className="text-lg font-semibold">{title}</h3>
                <ul className="mt-2 space-y-2">
                  {items.map((v) => (
                    <li key={v.text} className="flex gap-2.5">
                      <span aria-hidden className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-current text-xs font-bold ${color}`}>
                        {icon}
                      </span>
                      <span>{v.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      <ChartCard title="Návštěvy po dnech" note="Kolikrát někdo přišel na web. Každá další stránka, kterou si prohlédne, se počítá do zobrazených stránek.">
        {visitsShown ? (
          <BarChart
            label="Návštěvy webu po dnech za posledních 30 dní"
            unit="návštěv"
            bars={stats.days.map((d, i) => ({
              key: d.date,
              value: d.visits,
              axis: i % 7 === 0 ? dayLabel(d.date).replace(/^\S+\s/, "") : "",
              title: dayLabel(d.date),
              lines: [`${number(d.visits)} návštěv`, `${number(d.views)} zobrazených stránek`],
            }))}
          />
        ) : (
          <p className="text-wood-dark">Zatím žádná data. První čísla uvidíte den po nasazení.</p>
        )}
      </ChartCard>

      <div className="grid gap-x-8 md:grid-cols-2">
        <ChartCard title="Odkud lidé přicházejí" note="Za posledních 30 dní.">
          <Ranking items={stats.sources} names={trafficSources} />
        </ChartCard>
        <ChartCard title="Co si nejvíc prohlížejí" note="Za posledních 30 dní.">
          <Ranking items={stats.pages} names={trackedPages} limit={8} />
        </ChartCard>
      </div>
      {(stats.devices.length > 0 || stats.locales.length > 0) && (
        <p className="mt-3 text-wood-dark">
          {share(stats.devices, { mobile: "z mobilu", desktop: "z počítače" })}
          {stats.devices.length > 0 && stats.locales.length > 0 && ". "}
          {stats.locales.length > 0 && `Web čtou ${share(stats.locales, localeNames)}`}.
        </p>
      )}

      <ChartCard title="Žádosti o rezervaci po měsících" note="Všechny žádosti, z webu i zapsané ručně. V bublině je i počet potvrzených.">
        <BarChart
          label="Žádosti o rezervaci po měsících za poslední rok"
          unit="žádostí"
          bars={stats.reservations.months.map((m) => ({
            key: m.month,
            value: m.total,
            axis: monthLabel(m.month),
            title: monthLabel(m.month, true),
            lines: [`${number(m.total)} žádostí`, `${number(m.confirmed)} potvrzených`],
          }))}
        />
      </ChartCard>

      <ChartCard title="Žádosti podle druhu" note="Posledních 30 dní proti 30 dnům předtím.">
        <table className="w-full max-w-lg text-left">
          <thead className="text-sm text-wood-dark">
            <tr>
              <th className="py-1.5 font-semibold">Druh</th>
              <th className="py-1.5 text-right font-semibold">Teď</th>
              <th className="py-1.5 text-right font-semibold">Předtím</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-dark">
            {(["room", "table", "wedding", "event"] as const).map((type) => {
              const now = stats.reservations.byType.now[type] ?? 0;
              const before = stats.reservations.byType.before[type] ?? 0;
              return (
                <tr key={type}>
                  <td className="py-2">{typeNames[type]}</td>
                  <td className="py-2 text-right font-semibold tabular-nums">{now}</td>
                  <td className="py-2 text-right tabular-nums text-wood-dark">{before}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ChartCard>
    </section>
  );
}

function share(items: Count[], names: Record<string, string>) {
  const total = items.reduce((n, x) => n + x.count, 0);
  return items.map((x) => `${percent(x.count, total)} % ${names[x.key] ?? x.key}`).join(", ");
}

function Kpi({ label, pair }: { label: string; pair: Pair }) {
  const diff = change(pair);
  const up = diff !== null && diff > 0;
  return (
    <li className="rounded-md bg-cream p-4">
      <span className="block text-wood-dark">{label}</span>
      <span className="mt-1 block font-serif text-4xl font-semibold tabular-nums">{number(pair.now)}</span>
      <span className="mt-1 block text-sm">
        {diff === null || pair.before === pair.now ? (
          <span className="text-wood-dark">{pair.before ? "stejně jako předtím" : "předtím 0"}</span>
        ) : (
          <span className={up ? "font-semibold text-forest" : "font-semibold text-brick"}>
            {up ? "▲" : "▼"} {Math.abs(diff)} % <span className="font-normal text-wood-dark">proti {number(pair.before)} předtím</span>
          </span>
        )}
      </span>
    </li>
  );
}

function ChartCard({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold">{title}</h3>
      {note && <p className="text-sm text-wood-dark">{note}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

/** Vodorovné pruhy seřazené od největšího, jedna barva, číslo vždy vedle. */
function Ranking({ items, names, limit = 10 }: { items: Count[]; names: Record<string, string>; limit?: number }) {
  if (!items.length) return <p className="text-wood-dark">Zatím žádná data.</p>;
  const total = items.reduce((n, x) => n + x.count, 0);
  const max = items[0].count;
  return (
    <ul className="space-y-2">
      {items.slice(0, limit).map((x) => (
        <li key={x.key} className="grid grid-cols-[8rem_1fr_6rem] items-center gap-3">
          <span className="truncate">{names[x.key] ?? x.key}</span>
          <span className="h-3.5 rounded-r bg-paper-dark">
            <span className="block h-full rounded-r" style={{ width: `${(x.count / max) * 100}%`, background: BAR }} />
          </span>
          <span className="whitespace-nowrap text-right tabular-nums">
            {number(x.count)} <span className="text-sm text-wood-dark">{percent(x.count, total)} %</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

interface Bar {
  key: string;
  value: number;
  axis: string;
  title: string;
  lines: string[];
}

const niceMax = (max: number) => {
  if (max <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(max / 2));
  return Math.ceil(max / 2 / step) * step * 2;
};

/** Sloupcový graf jedné řady s bublinou při najetí a přepnutím na tabulku. */
function BarChart({ bars, label, unit }: { bars: Bar[]; label: string; unit: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const top = niceMax(Math.max(...bars.map((b) => b.value)));
  const hovered = active === null ? null : bars[active];

  return (
    <div>
      <button type="button" onClick={() => setTable(!table)} className="mb-2 text-sm font-semibold text-wood underline underline-offset-4">
        {table ? "Zobrazit jako graf" : "Zobrazit jako tabulku"}
      </button>
      {table ? (
        <div className="max-h-80 max-w-lg overflow-y-auto">
          <table className="w-full text-left">
            <tbody className="divide-y divide-paper-dark">
              {bars.map((b) => (
                <tr key={b.key}>
                  <td className="py-1.5">{b.title}</td>
                  {b.lines.map((line) => (
                    <td key={line} className="py-1.5 text-right tabular-nums">{line}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <figure aria-label={label} className="relative">
          <div className="relative ml-9 h-56" onMouseLeave={() => setActive(null)}>
            {[0, 0.5, 1].map((f) => (
              <div key={f} className="absolute inset-x-0 border-t border-paper-dark" style={{ bottom: `${f * 100}%` }}>
                <span className="absolute -left-9 -translate-y-1/2 w-7 text-right text-xs tabular-nums text-wood-dark">{number(top * f)}</span>
              </div>
            ))}
            <div className="absolute inset-0 flex items-end gap-[2px]">
              {bars.map((b, i) => (
                <div
                  key={b.key}
                  tabIndex={0}
                  role="img"
                  aria-label={`${b.title}: ${b.lines.join(", ")}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="flex h-full min-w-0 flex-1 cursor-default items-end outline-offset-2"
                >
                  <div
                    className="w-full rounded-t-[4px] transition-colors"
                    style={{ height: `${(b.value / top) * 100}%`, minHeight: b.value ? 2 : 0, background: active === i ? BAR_HOVER : BAR }}
                  />
                </div>
              ))}
            </div>
            {hovered && active !== null && (
              <div
                role="status"
                className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-wood-deep px-3 py-2 text-sm text-cream shadow-lg"
                style={{
                  left: `clamp(4.5rem, ${((active + 0.5) / bars.length) * 100}%, calc(100% - 4.5rem))`,
                  bottom: `calc(${Math.min((hovered.value / top) * 100, 78)}% + 10px)`,
                }}
              >
                <span className="block font-semibold">{hovered.title}</span>
                {hovered.lines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </div>
            )}
          </div>
          <div className="ml-9 mt-1.5 flex h-4 gap-[2px] text-xs text-wood-dark" aria-hidden>
            {bars.map((b) => (
              <span key={b.key} className="relative min-w-0 flex-1">
                {b.axis && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{b.axis}</span>}
              </span>
            ))}
          </div>
          <figcaption className="sr-only">{`${label}, v ${unit}`}</figcaption>
        </figure>
      )}
    </div>
  );
}
