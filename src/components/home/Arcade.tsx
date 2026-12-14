import type { CSSProperties } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

const bays = [
  {
    key: "archRestaurant",
    descKey: "archRestaurantDesc",
    href: "/restaurace",
    image: "/Fotky/Interier_Restaurace/nove-24-1-scaled-2.jpg",
    position: "50% 60%",
  },
  {
    key: "archPension",
    descKey: "archPensionDesc",
    href: "/penzion",
    image: "/Fotky/Penzion_Pokoje/aDSC_0942.jpg",
    position: "62% 50%",
  },
  {
    key: "archWedding",
    descKey: "archWeddingDesc",
    href: "/rezervace?typ=svatba",
    image: "/Fotky/Akce/aDSC_0877-2.jpg",
    position: "40% 50%",
  },
  {
    key: "archTrips",
    descKey: "archTripsDesc",
    href: "/vylety",
    image: "/Fotky/Exterier_Dvur/P1010170-2.jpg",
    position: "45% 70%",
  },
] as const;

/** Arkáda ze dvora: čtyři oblouky jsou zároveň rozcestník webu. */
export function Arcade() {
  const t = useTranslations("home");

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-3 gap-y-6 px-5 md:flex md:gap-5">
      {bays.map(({ key, descKey, href, image, position }, i) => (
        <Link
          key={key}
          href={href}
          className="arcade-bay group flex flex-col"
          style={{ "--bay": i } as CSSProperties}
        >
          <div className="arch h-48 sm:h-64 md:h-[clamp(17rem,44vh,27rem)]">
            <Image
              src={image}
              alt=""
              fill
              priority
              className="object-cover"
              style={{ objectPosition: position }}
              sizes="(max-width: 768px) 50vw, 400px"
            />
            <span className="gate gate-left" />
            <span className="gate gate-right" />
          </div>
          <div className="relative flex-1 px-1 py-4 md:px-4 text-cream arcade-plinth">
            <p className="relative font-serif text-xl font-semibold leading-tight group-hover:text-ochre sm:text-2xl">
              {t(key)}
            </p>
            <p className="relative mt-1 text-sm leading-snug text-cream/80 sm:text-base">{t(descKey)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
