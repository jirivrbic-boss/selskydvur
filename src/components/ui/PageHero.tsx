import { ReactNode } from "react";
import Image from "next/image";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  image: string;
}

/** Okrová zeď s jedním obloukem — zmenšená verze arkády z úvodní stránky. */
export function PageHero({ title, subtitle, image }: PageHeroProps) {
  return (
    <section className="overflow-hidden border-b-[14px] border-wood-deep bg-ochre">
      <div className="mx-auto grid max-w-7xl items-end gap-8 px-5 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-12">
        <div className="md:self-center md:pb-12">
          <h1 className="text-5xl font-semibold tracking-tight md:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-[45ch] text-xl">{subtitle}</p>}
        </div>
        <div className="arch h-52 md:h-80">
          <Image src={image} alt="" fill priority className="object-cover" sizes="(max-width: 768px) 100vw, 600px" />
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
