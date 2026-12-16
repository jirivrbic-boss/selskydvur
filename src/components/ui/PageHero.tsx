import { ReactNode } from "react";
import Image from "@/components/ui/SiteImage";
import { ArchGarland } from "@/components/ui/Botanical";
import { FarmScene, farmViewBox } from "@/components/home/FarmScene";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  image: string;
}

/** Světlé záhlaví podstránky: nadpis vlevo, fotka v oblouku vpravo. */
export function PageHero({ title, subtitle, image }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-ochre bg-paper">
      <svg viewBox={farmViewBox} className="farm-sketch -z-10" aria-hidden>
        <FarmScene />
      </svg>
      <div className="mx-auto grid max-w-7xl items-end gap-10 px-5 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-14">
        <div className="md:self-center md:pb-16">
          <h1 className="text-5xl font-semibold tracking-tight text-wood-deep md:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-[45ch] font-serif text-xl italic text-wood-dark">{subtitle}</p>}
          <span className="mt-6 block h-0.5 w-24 rounded-full bg-olive" aria-hidden />
        </div>
        <div className="relative mx-6 md:mx-10">
          <div className="arch h-52 md:h-80">
            <Image src={image} alt="" fill priority className="object-cover" sizes="(max-width: 768px) 100vw, 600px" />
          </div>
          <ArchGarland />
        </div>
      </div>
    </section>
  );
}

interface PageSectionProps {
  children: ReactNode;
  className?: string;
}

export function PageSection({ children, className = "" }: PageSectionProps) {
  return <section className={`mx-auto max-w-7xl px-5 py-14 md:py-20 ${className}`}>{children}</section>;
}
