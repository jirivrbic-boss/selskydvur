"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Image from "@/components/ui/SiteImage";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { FarmScene, farmAreas, farmViewBox, type SpotId } from "@/components/home/FarmScene";

interface Spot {
  id: SpotId;
  image: string;
  position?: string;
  href: string;
  /** Kde nad kresbou visí značka. */
  pin: [number, number];
}

const spots: Spot[] = [
  { id: "deer", image: "/Fotky/Exterier_Dvur/nove-17-scaled.jpg", position: "60% 60%", href: "/galerie", pin: [150, 262] },
  { id: "pension", image: "/Fotky/Penzion_Pokoje/aDSC_0919.jpg", href: "/rezervace?typ=pokoj", pin: [590, 196] },
  { id: "yard", image: "/Fotky/Exterier_Dvur/DSC_7546.jpg", href: "/rezervace?typ=pokoj", pin: [830, 242] },
  { id: "restaurant", image: "/Fotky/Interier_Restaurace/nove-24-1-scaled-2.jpg", href: "/restaurace", pin: [1060, 210] },
  { id: "terrace", image: "/Fotky/Exterier_Dvur/DSC_7537.jpg", href: "/rezervace", pin: [1305, 292] },
  { id: "hall", image: "/Fotky/Akce/aDSC_0844-2.jpg", href: "/rezervace?typ=svatba", pin: [1457, 200] },
  { id: "trips", image: "/Fotky/Exterier_Dvur/DSC_7567.jpg", position: "50% 40%", href: "/vylety", pin: [1572, 296] },
];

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
    <svg ref={svg} viewBox={farmViewBox} className="farm-drawing block h-auto w-full" role="group" aria-label={t("drawingLabel")}>
      <FarmScene />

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
            <path d={farmAreas[spot.id]} className="farm-area" />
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
      {/* Skutečný dvůr za nadpisem: nahoře vidět, směrem ke kresbě mizí */}
      <div className="relative isolate">
        <div className="farm-photo" aria-hidden>
          <Image src="/Fotky/Exterier_Dvur/nove-7-scaled.jpg" alt="" fill priority className="object-cover object-[50%_40%]" sizes="100vw" />
        </div>
        {intro}
      </div>
      <div ref={scroller} className="overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
        <div className="relative isolate mx-auto min-w-[56rem] max-w-[100rem] px-3 md:px-6">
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
