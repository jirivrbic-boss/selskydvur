"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { decorativeAssets } from "@/lib/assets";

interface SectionDecorationConfig {
  src: string;
  alt: string;
  side: "left" | "right";
  size: number;
  /** Poloměr půlkruhu — jak daleko zajde dovnitř stránky v polovině scrollu */
  radius: number;
}

/** Pořadí: rostlina → koza → pšenice → husa (strany prohozené oproti původnímu návrhu) */
export const homeSectionDecorations: SectionDecorationConfig[] = [
  {
    src: decorativeAssets.plant,
    alt: "",
    side: "right",
    size: 140,
    radius: 72,
  },
  {
    src: decorativeAssets.goat,
    alt: "",
    side: "left",
    size: 150,
    radius: 78,
  },
  {
    src: decorativeAssets.wheat,
    alt: "",
    side: "right",
    size: 145,
    radius: 74,
  },
  {
    src: decorativeAssets.goose,
    alt: "",
    side: "left",
    size: 155,
    radius: 80,
  },
];

/** Půlkruh: u kraje → dovnitř → zpět ke kraji (sin křivka) */
function semicircleOffset(progress: number, radius: number) {
  return Math.sin(progress * Math.PI) * radius;
}

function ArcDecoration({
  item,
  scrollYProgress,
}: {
  item: SectionDecorationConfig;
  scrollYProgress: MotionValue<number>;
}) {
  const inward = useTransform(scrollYProgress, (p) => semicircleOffset(p, item.radius));
  const x = useTransform(inward, (d) => (item.side === "left" ? d : -d));
  const y = useTransform(scrollYProgress, (p) => semicircleOffset(p, item.radius * 0.3));
  const opacity = useTransform(scrollYProgress, [0, 0.08, 0.92, 1], [1, 1, 1, 0]);

  return (
    <motion.div
      className={`pointer-events-none absolute hidden lg:block ${
        item.side === "left" ? "-left-3 xl:-left-4" : "-right-3 xl:-right-4"
      }`}
      style={{
        top: -item.size / 2,
        opacity,
        x,
        y,
      }}
    >
      <Image
        src={item.src}
        alt={item.alt}
        width={item.size}
        height={item.size}
        className="object-contain drop-shadow-lg"
      />
    </motion.div>
  );
}

interface HomeSectionDecorationProps {
  index: 0 | 1 | 2 | 3;
}

/** Dekorace v mezeře mezi dvěma sekcemi — vložit mezi PageSection bloky. */
export function HomeSectionDecoration({ index }: HomeSectionDecorationProps) {
  const ref = useRef<HTMLDivElement>(null);
  const item = homeSectionDecorations[index];
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "end 0.1"],
  });

  return (
    <div ref={ref} className="relative z-20 h-0 overflow-visible">
      <ArcDecoration item={item} scrollYProgress={scrollYProgress} />
    </div>
  );
}
