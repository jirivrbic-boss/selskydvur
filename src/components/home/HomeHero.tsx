import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";

const icon = "h-9 w-9 text-olive";

const icons = {
  restaurant: (
    <svg className={icon} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
      <path d="M9 4v8a3 3 0 0 0 6 0V4M12 4v24M22 28V4c-3 2-4.5 6-4.5 11h4.5" />
    </svg>
  ),
  pension: (
    <svg className={icon} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 8v17M28 25v-6a3 3 0 0 0-3-3H4M4 20h24" />
      <rect x="7" y="11" width="7" height="5" rx="1.5" />
    </svg>
  ),
  wedding: (
    <svg className={icon} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <circle cx="12" cy="19" r="7.5" />
      <circle cx="20" cy="19" r="7.5" />
      <path d="M10 6h4l-2 3.5zM12 9.5v2" strokeLinejoin="round" />
    </svg>
  ),
  trips: (
    <svg className={icon} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="7.5" cy="21" r="5" />
      <circle cx="24.5" cy="21" r="5" />
      <path d="M7.5 21 12 12h10l2.5 9M12 12l4.5 9h-9M16.5 21 22 12M11 9h3M20 8h3l-1 4" />
    </svg>
  ),
};

const highlights = [
  { key: "archRestaurant", desc: "archRestaurantDesc", href: "/restaurace", icon: icons.restaurant },
  { key: "archPension", desc: "archPensionDesc", href: "/penzion", icon: icons.pension },
  { key: "archWedding", desc: "archWeddingDesc", href: "/rezervace?typ=svatba", icon: icons.wedding },
  { key: "archTrips", desc: "archTripsDesc", href: "/vylety", icon: icons.trips },
] as const;

/** Úvod: text vlevo, fotka dvora vpravo jemně přechází do slonové kosti, pod tím rozcestník. */
export async function HomeHero() {
  const t = await getTranslations("home");

  return (
    <section className="bg-paper">
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[62%]">
          <Image
            src="/Fotky/Exterier_Dvur/DSC_7525.jpg"
            alt=""
            fill
            priority
            className="object-cover object-[60%_50%]"
            sizes="(max-width: 1024px) 100vw, 62vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/85 to-paper/10 lg:via-paper/25" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-paper to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:py-28">
          <div className="max-w-xl">
            <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-olive">
              <span className="h-px w-8 bg-olive" aria-hidden />
              {t("heroEyebrow")}
            </p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.02] tracking-tight text-wood-deep sm:text-6xl xl:text-7xl">
              {t("heroName")}
            </h1>
            <p className="mt-6 max-w-[40ch] font-serif text-xl italic leading-relaxed text-wood-dark md:text-2xl">
              {t("heroSubtitle")}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/rezervace" className="btn-primary">
                {t("ctaReserve")}
              </Link>
              <Link href="/rezervace?typ=pokoj" className="btn-secondary bg-cream/80">
                {t("ctaRoom")}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <nav aria-label={t("heroEyebrow")} className="border-y border-ochre bg-cream">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 px-5 lg:grid-cols-4">
          {highlights.map(({ key, desc, href, icon: svg }, i) => (
            <li key={key} className={`border-ochre py-2 ${i ? "lg:border-l" : ""} ${i % 2 ? "max-lg:border-l" : ""} ${i > 1 ? "max-lg:border-t" : ""}`}>
              <Link href={href} className="group flex flex-col items-center gap-2 px-3 py-6 text-center">
                {svg}
                <span className="font-serif text-xl font-semibold text-wood-deep group-hover:text-olive">{t(key)}</span>
                <span className="font-serif italic leading-snug text-wood-dark">{t(desc)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
