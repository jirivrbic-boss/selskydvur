import { ReactNode } from "react";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  image?: string;
}

export function PageHero({ title, subtitle, image }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-wood-light/30">
      {image && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${image})` }}
        />
      )}
      <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
        <h1 className="section-title">{title}</h1>
        {subtitle && <p className="section-subtitle mb-0 max-w-2xl">{subtitle}</p>}
      </div>
      <div className="wood-divider mx-auto max-w-xs" />
    </section>
  );
}

interface PageSectionProps {
  children: ReactNode;
  className?: string;
}

export function PageSection({ children, className = "" }: PageSectionProps) {
  return (
    <section className={`mx-auto max-w-7xl px-4 py-12 md:py-16 ${className}`}>
      {children}
    </section>
  );
}
