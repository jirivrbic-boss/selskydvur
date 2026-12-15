"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

type SpotId = "deer" | "pension" | "yard" | "restaurant" | "terrace" | "hall" | "trips";

interface Spot {
  id: SpotId;
  image: string;
  position?: string;
  href: string;
  /** Plocha budovy, která se po výběru zabarví. */
  area: string;
  /** Kde nad kresbou visí značka. */
  pin: [number, number];
}

const spots: Spot[] = [
  { id: "deer", image: "/Fotky/Exterier_Dvur/nove-17-scaled.jpg", position: "60% 60%", href: "/restaurace", area: "M18 400 V338 C80 318 230 318 302 338 V400 Z", pin: [150, 262] },
  { id: "pension", image: "/Fotky/Penzion_Pokoje/aDSC_0919.jpg", href: "/rezervace?typ=pokoj", area: "M405 300 L470 215 L710 215 L775 300 L760 300 V400 H420 V300 Z", pin: [590, 196] },
  { id: "yard", image: "/Fotky/Exterier_Dvur/nove-12-scaled.jpg", href: "/galerie", area: "M762 300 L830 262 L898 300 L890 300 V400 H770 V300 Z", pin: [830, 242] },
  { id: "restaurant", image: "/Fotky/Interier_Restaurace/nove-24-1-scaled-2.jpg", href: "/restaurace", area: "M888 310 L940 230 L1190 230 L1242 310 L1230 310 V400 H900 V310 Z", pin: [1060, 210] },
  { id: "terrace", image: "/Fotky/Exterier_Dvur/DSC_7537.jpg", href: "/rezervace", area: "M1238 340 L1305 312 L1372 340 V400 H1238 Z", pin: [1305, 292] },
  { id: "hall", image: "/Fotky/Akce/aDSC_0844-2.jpg", href: "/rezervace?typ=svatba", area: "M1375 300 L1457 220 L1540 300 L1530 300 V400 H1385 V300 Z", pin: [1457, 200] },
  { id: "trips", image: "/Fotky/Exterier_Dvur/DSC_7567.jpg", position: "50% 40%", href: "/vylety", area: "M1528 310 H1612 V400 H1528 Z", pin: [1572, 296] },
];

/** Daněk z boku, nohy na nule. */
function Deer({ x, y, scale = 1, flip, antlers = true }: { x: number; y: number; scale?: number; flip?: boolean; antlers?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-32 -40 C-30 -52 18 -54 26 -44 C30 -38 28 -30 22 -28 L-26 -28 C-34 -30 -35 -36 -32 -40 Z M-24 -29 L-26 0 M-16 -29 L-14 0 M14 -29 L12 0 M21 -29 L24 0 M20 -46 L32 -72 M27 -40 L42 -66 M32 -73 C36 -80 46 -78 54 -70 L46 -65 C43 -65 42 -66 42 -66 M35 -78 L30 -86 M-32 -40 L-37 -31" />
      {antlers && <path d="M37 -80 C34 -94 40 -104 52 -110 M41 -94 C47 -96 53 -100 57 -107 M36 -86 C29 -91 25 -99 25 -108 M29 -95 C24 -97 21 -101 19 -106" />}
    </g>
  );
}

function Goose({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 400) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-14 -9 C-14 -19 6 -21 12 -13 C14 -7 8 -1 -2 -1 C-10 -1 -14 -4 -14 -9 Z M8 -16 C10 -25 12 -31 16 -33 L24 -31 M-2 -1 L-2 0 M3 -1 L3 0" />
    </g>
  );
}

/** Stejně široké oblouky jako arkáda na dvoře. */
const arches = [920, 982, 1044, 1106, 1168].map((x) => `M${x} 392 V352 A18 18 0 0 1 ${x + 36} 352 V392`).join(" ");
const windows = [0, 1].flatMap((row) => Array.from({ length: 8 }, (_, i) => `M${442 + i * 38} ${316 + row * 40} h18 v22 h-18 Z`)).join(" ");

function Drawing({ active, onPick }: { active: SpotId; onPick: (id: SpotId) => void }) {
  const t = useTranslations("home.farm");
  const svg = useRef<SVGSVGElement>(null);

  // Délku každé čáry zná až prohlížeč; podle ní se kresba jednou „nakreslí“.
  useEffect(() => {
    const root = svg.current!;
    root.querySelectorAll<SVGPathElement>(".farm-ink path").forEach((path) => {
      path.style.setProperty("--len", `${Math.ceil(path.getTotalLength()) + 1}`);
    });
    root.classList.add("is-drawing");
  }, []);

  const key = (id: SpotId) => (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onPick(id);
    }
  };

  return (
    <svg ref={svg} viewBox="0 120 1620 300" className="farm-drawing block h-auto w-full" role="group" aria-label={t("drawingLabel")}>
      <g className="farm-ink">
        {/* Krušné hory na obzoru a cesta */}
        <path className="faint" d="M0 296 C160 262 300 284 430 268 S700 236 860 252 S1180 230 1330 256 S1540 272 1620 258" />
        <path d="M0 400 H1620" />
      </g>

      {/* Budovy a koruna lípy zakryjí linku kopců za nimi */}
      <g className="farm-mass" aria-hidden>
        {spots.filter((spot) => spot.id !== "deer" && spot.id !== "trips").map((spot) => (
          <path key={spot.id} d={spot.area} />
        ))}
        <path d="M314 330 C282 326 276 290 302 280 C296 248 336 232 356 252 C378 236 414 258 402 284 C428 298 414 334 384 332 C372 344 330 344 314 330 Z" />
      </g>

      <g className="farm-ink">

        {/* Louka, plot a daňci */}
        <path d="M30 360 V400 M90 360 V400 M150 360 V400 M210 360 V400 M270 360 V400 M24 372 H276 M24 388 H276" />
        <Deer x={112} y={396} />
        <Deer x={232} y={398} scale={0.82} flip antlers={false} />

        {/* Lípa */}
        <path d="M352 400 C350 380 354 350 350 322 M350 350 L334 334 M351 340 L368 326 M314 330 C282 326 276 290 302 280 C296 248 336 232 356 252 C378 236 414 258 402 284 C428 298 414 334 384 332 C372 344 330 344 314 330 Z" />

        {/* Penzion: šestnáct oken, šestnáct pokojů */}
        <path d="M405 300 L470 215 L710 215 L775 300 Z M420 300 V400 M760 300 V400" />
        <path className="thin" d={windows} />

        {/* Brána do dvora a husy */}
        <path d="M770 400 V300 H890 V400 M762 300 L830 262 L898 300 M790 400 V350 A40 40 0 0 1 870 350 V400" />
        <Goose x={804} />
        <Goose x={832} />
        <Goose x={866} flip />

        {/* Restaurace s arkádou a komínem */}
        <path d="M888 310 L940 230 L1190 230 L1242 310 Z M900 310 V400 M1230 310 V400 M1150 230 V204 H1168 V230" />
        <path className="thin" d={arches} />
        <path className="faint" d="M1159 198 C1150 186 1170 178 1160 166 C1152 156 1168 148 1162 136" />

        {/* Pergola na terase */}
        <path d="M1238 340 L1305 312 L1372 340 Z M1250 340 V400 M1305 340 V400 M1360 340 V400" />
        <path className="thin" d="M1262 378 H1292 M1277 378 V400 M1318 378 H1348 M1333 378 V400" />

        {/* Hrázděný sál */}
        <path d="M1375 300 L1457 220 L1540 300 Z M1385 300 V400 M1530 300 V400" />
        <path className="thin" d="M1385 340 H1530 M1420 300 V400 M1495 300 V400 M1385 300 L1420 340 M1530 300 L1495 340 M1440 400 V356 H1475 V400 M1434 352 Q1457 368 1481 352" />

        {/* Rozcestník na Soos */}
        <path d="M1566 400 V314 M1566 322 H1600 L1608 330 L1600 338 H1566 M1566 346 H1540 L1532 354 L1540 362 H1566" />
        <text x="1572" y="334" className="farm-sign">SOOS</text>
      </g>

      {spots.map((spot) => {
        const isActive = spot.id === active;
        return (
          <g
            key={spot.id}
            role="button"
            tabIndex={0}
            aria-pressed={isActive}
            aria-label={t(`${spot.id}.name`)}
            className="farm-spot"
            onClick={() => onPick(spot.id)}
            onKeyDown={key(spot.id)}
          >
            <path d={spot.area} className="farm-area" />
            <g className="farm-pin" transform={`translate(${spot.pin[0]} ${spot.pin[1]})`}>
              <circle r="11" />
              <path d="M-4.5 0 H4.5 M0 -4.5 V4.5" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/** Kreslený statek: klikem na budovu se pod ní ukáže skutečná fotka a co tam najdete. */
export function FarmPanorama({ intro }: { intro: ReactNode }) {
  const t = useTranslations("home.farm");
  const [active, setActive] = useState<SpotId>("restaurant");
  const scroller = useRef<HTMLDivElement>(null);
  const spot = spots.find((s) => s.id === active)!;

  // Na telefonu je kresba širší než displej: začne se u restaurace, ne u louky.
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.55;
  }, []);

  return (
    <section className="bg-paper">
      {intro}
      <div ref={scroller} className="overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
        <div className="mx-auto min-w-[56rem] max-w-[100rem] px-3 md:px-6">
          <Drawing active={active} onPick={setActive} />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-16 md:pb-24">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 py-5 [scrollbar-width:none] md:flex-wrap md:justify-center">
          {spots.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === active} onClick={() => setActive(s.id)} className="chip shrink-0">
              {t(`${s.id}.name`)}
            </button>
          ))}
        </div>

        <div key={spot.id} className="rise-in grid gap-8 pt-4 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-14" aria-live="polite">
          <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-paper-dark">
            <Image
              src={spot.image}
              alt={t(`${spot.id}.alt`)}
              fill
              className="object-cover"
              style={{ objectPosition: spot.position }}
              sizes="(max-width: 1024px) 100vw, 720px"
            />
          </div>
          <div>
            <h2 className="text-4xl font-semibold text-wood-deep md:text-5xl">{t(`${spot.id}.title`)}</h2>
            <p className="mt-5 max-w-[46ch] font-serif text-xl leading-relaxed text-wood-dark">{t(`${spot.id}.text`)}</p>
            <p className="mt-4 text-lg font-semibold text-olive">{t(`${spot.id}.fact`)}</p>
            <Link href={spot.href} className="btn-primary mt-8">
              {t(`${spot.id}.cta`)}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
