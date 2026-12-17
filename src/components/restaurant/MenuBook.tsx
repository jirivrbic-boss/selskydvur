"use client";

import { forwardRef, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import HTMLFlipBook from "react-pageflip";
import { useLocale, useTranslations } from "next-intl";
import { paginate, SECTION_GAP, type PagePart } from "@/components/restaurant/menu-pages";
import { contact } from "@/lib/contact";
import type { MenuItem, MenuSection } from "@/lib/menu-data";

/** Poměr stran skutečných desek; na telefonu je strana vyšší, aby se na ni vešlo víc jídel. */
const COVER_RATIO = 1.357;
const PHONE_RATIO = 1.55;

type PageFlipApi = {
  flip: (page: number) => void;
  flipNext: () => void;
  flipPrev: () => void;
  getCurrentPageIndex: () => number;
};

interface Layout {
  width: number;
  height: number;
  spread: boolean;
}

/** Vnitřní okraje strany, stejné při měření i v knize. */
const padding = (spread: boolean) => (spread ? { x: 34, y: 34 } : { x: 22, y: 24 });

/** Knihovna si inline styly listu přepisuje, vzhled proto patří do tříd a dovnitř. */
const Sheet = forwardRef<HTMLDivElement, { className: string; hard?: boolean; children: ReactNode }>(
  function Sheet({ className, hard, children }, ref) {
    return (
      <div ref={ref} className={className} data-density={hard ? "hard" : "soft"}>
        {children}
      </div>
    );
  }
);

function PartTitle({ section, continued }: { section: MenuSection; continued?: boolean }) {
  const t = useTranslations("restaurant");
  const locale = useLocale();
  return (
    <div className="pb-2">
      <p className="border-b-2 border-ochre pb-1.5 font-serif text-[22px] font-semibold leading-tight">
        {section.title[locale] ?? section.title.cs}
        {continued && <span className="text-sm font-normal text-wood-dark"> ({t("menuContinued")})</span>}
      </p>
    </div>
  );
}

function Dish({ item }: { item: MenuItem }) {
  const locale = useLocale();
  const details = [item.weight, item.allergens?.length && `(${item.allergens.join(", ")})`].filter(Boolean).join(" ");
  return (
    <div className="flex items-baseline gap-3 py-[7px]">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-[1.3]">
          {item.name[locale] ?? item.name.cs}
          {details && <span className="whitespace-nowrap text-xs font-normal text-wood-dark"> {details}</span>}
        </p>
        {item.de && (
          <p lang="de" className="text-[13px] italic leading-[1.35] text-wood-dark">
            {item.de}
          </p>
        )}
      </div>
      <p className="whitespace-nowrap font-serif text-base font-semibold text-olive">{item.price} Kč</p>
    </div>
  );
}

function Sprig({ flipped }: { flipped?: boolean }) {
  return (
    <svg viewBox="0 0 120 16" className={`h-4 w-28 text-olive ${flipped ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" aria-hidden>
      <path d="M4 8h44M72 8h44" />
      <path d="M50 8c4-5 8-5 10 0-2 5-6 5-10 0Z" fill="currentColor" />
      <path d="M60 8c4-5 8-5 10 0-2 5-6 5-10 0Z" />
    </svg>
  );
}

/** Desky ve stylu webu: slonová kost, olivový rám, příbor a název. */
function Cover({ back }: { back?: boolean }) {
  return (
    <div className="absolute inset-0 p-4">
      <div className="flex h-full flex-col items-center justify-center border-2 border-olive/70 p-2 text-center outline outline-1 outline-offset-[5px] outline-olive/40">
        {back ? (
          <>
            <Sprig />
            <p className="mt-5 font-serif text-xl font-semibold text-wood-deep">Selský dvůr</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.35em] text-olive">Nový Drahov</p>
            <p className="mt-5 text-sm text-wood-dark">{contact.phone}</p>
          </>
        ) : (
          <>
            <svg viewBox="0 0 48 48" className="h-14 w-14 text-wood-deep" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
              <path d="M14 6v11a4 4 0 0 0 8 0V6M18 6v36M34 42V6c-4 3-6 8-6 15h6" />
            </svg>
            <div className="mt-4 flex w-full items-center gap-3 px-4" aria-hidden>
              <span className="h-px flex-1 bg-wood-deep/50" />
              <span className="h-1.5 w-1.5 rotate-45 bg-olive" />
              <span className="h-px flex-1 bg-wood-deep/50" />
            </div>
            <p className="mt-3 font-serif text-6xl sm:text-7xl font-semibold leading-none tracking-tight text-wood-deep">Menu</p>
            <div className="mt-4">
              <Sprig />
            </div>
            <p className="mt-8 font-serif text-2xl font-semibold text-wood-deep">Selský dvůr</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.35em] text-olive">Nový Drahov</p>
          </>
        )}
      </div>
    </div>
  );
}

function Arrow({ flipped }: { flipped?: boolean }) {
  return (
    <svg className={`h-6 w-6 ${flipped ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}

/** Kniha se roztáhne na šířku obalu: na počítači dvoustrana, na telefonu jedna strana. */
export function MenuBook({ sections }: { sections: MenuSection[] }) {
  const frame = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [book, setBook] = useState<{ pages: PagePart[][]; layout: Layout } | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const available = Math.floor(entry.contentRect.width) - 24;
      const spread = available >= 720;
      const width = Math.min(470, spread ? Math.floor(available / 2) : available);
      const height = Math.round(width * (spread ? COVER_RATIO : PHONE_RATIO));
      setLayout((old) => (old?.width === width && old.spread === spread ? old : { width, height, spread }));
    });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!layout) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled || !ruler.current) return;
      const heights = Array.from(ruler.current.children, (section) => {
        const [header, ...items] = Array.from(section.children, (row) => row.getBoundingClientRect().height);
        return { header, items };
      });
      setBook({ pages: paginate(sections, heights, layout.height - 2 * padding(layout.spread).y - 4), layout });
    });
    return () => {
      cancelled = true;
    };
  }, [layout, sections]);

  return (
    <div ref={frame} className="relative w-full overflow-x-clip">
      {layout && (
        <div
          ref={ruler}
          aria-hidden
          className="invisible absolute left-0 top-0 h-0 overflow-hidden"
          style={{ width: layout.width - 2 * padding(layout.spread).x }}
        >
          {sections.map((section, s) => (
            <div key={s}>
              <PartTitle section={section} />
              {section.items.map((item, i) => (
                <Dish key={i} item={item} />
              ))}
            </div>
          ))}
        </div>
      )}
      {book ? (
        <OpenableBook key={`${book.layout.width}-${book.layout.spread}`} {...book} sections={sections} />
      ) : (
        <div className="min-h-[640px]" />
      )}
    </div>
  );
}

function OpenableBook({ pages, layout, sections }: { pages: PagePart[][]; layout: Layout; sections: MenuSection[] }) {
  const t = useTranslations("restaurant");
  const locale = useLocale();
  const ref = useRef<{ pageFlip: () => PageFlipApi | undefined }>(null);
  const [page, setPage] = useState(0);
  const [turning, setTurning] = useState(false);
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const { width, height, spread } = layout;
  // Desky, obsah, strany s jídly a případně závěrečná strana, aby zadní desky vyšly samostatně.
  const needsEnding = spread && pages.length % 2 === 0;
  const last = pages.length + (needsEnding ? 3 : 2);
  const closed = page === 0;
  const atBack = page >= last;

  const api = () => ref.current?.pageFlip();
  const goTo = (target: number) => {
    if (!turning) api()?.flip(target);
  };
  const next = () => !turning && api()?.flipNext();
  const previous = () => !turning && api()?.flipPrev();

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") next();
    else if (event.key === "ArrowLeft") previous();
  };

  const onState = useCallback((event: { data: string }) => {
    if (event.data === "flipping") setTurning(true);
    if (event.data === "read") {
      setTurning(false);
      setPage(ref.current?.pageFlip()?.getCurrentPageIndex() ?? 0);
    }
  }, []);

  // Zavřená kniha leží uprostřed; při otevírání se posune, aby byl uprostřed hřbet.
  const opening = closed && !turning;
  const shift = !spread || turning ? 0 : opening ? -width / 2 : atBack ? width / 2 : 0;

  const visible = (spread ? [page, page + 1] : [page]).flatMap((index) => pages[index - 2] ?? []);
  const names = [...new Set(visible.map(({ section }) => section.title[locale] ?? section.title.cs))];

  // Nové pole stránek by knihu uprostřed otáčení resetovalo, proto se skládá jen jednou.
  const sheets = useMemo(() => {
    const body = { padding: `${padding(spread).y}px ${padding(spread).x}px` };
    const pageOf = (section: MenuSection) => pages.findIndex((parts) => parts.some((part) => part.section === section)) + 2;
    return [
      <Sheet key="front" hard className="menu-cover">
        <Cover />
      </Sheet>,
      <Sheet key="contents" className="menu-page">
        <div className="flex h-full flex-col" style={body}>
          <p className="font-serif text-3xl font-semibold">{t("menuContents")}</p>
          <div className="mt-4 flex-1">
            {sections.map((section) => (
              <button
                key={section.title.cs}
                type="button"
                tabIndex={-1}
                onClick={() => ref.current?.pageFlip()?.flip(pageOf(section))}
                className="flex w-full cursor-pointer items-baseline gap-2 py-[7px] text-left font-serif text-lg leading-tight hover:text-olive"
              >
                <span className="pointer-events-none">{section.title[locale] ?? section.title.cs}</span>
                <span className="pointer-events-none flex-1 border-b-2 border-dotted border-wood-light" />
                <span className="pointer-events-none tabular-nums">{pageOf(section)}</span>
              </button>
            ))}
          </div>
          <p className="text-xs leading-snug text-wood-dark">{t("allergensNote")}</p>
        </div>
      </Sheet>,
      ...pages.map((parts, index) => (
        <Sheet key={index} className="menu-page">
          <div className="relative h-full" style={body}>
            {parts.map((part, i) => (
              <div key={part.section.title.cs} style={{ marginTop: i ? SECTION_GAP : 0 }}>
                <PartTitle section={part.section} continued={part.continued} />
                {part.items.map((item) => (
                  <Dish key={`${item.name.cs}-${item.weight ?? ""}`} item={item} />
                ))}
              </div>
            ))}
            <p className="absolute inset-x-0 bottom-2 text-center font-serif text-xs text-wood-dark">{index + 2}</p>
          </div>
        </Sheet>
      )),
      ...(needsEnding
        ? [
            <Sheet key="ending" className="menu-page">
              <div className="flex h-full flex-col items-center justify-center text-center" style={body}>
                <p className="font-serif text-4xl font-semibold">{t("menuEnjoy")}</p>
                <p className="mt-4 text-wood-dark">{contact.phone}</p>
              </div>
            </Sheet>,
          ]
        : []),
      <Sheet key="back" hard className="menu-cover">
        <Cover back />
      </Sheet>,
    ];
  }, [pages, sections, spread, needsEnding, locale, t]);

  return (
    <div onKeyDown={onKeyDown}>
      <div
        aria-hidden
        className="relative mx-auto my-3 transition-transform duration-700 ease-out motion-reduce:transition-none"
        style={{ width: spread ? width * 2 : width, height, transform: `translateX(${shift}px)` }}
      >
        <div className="menu-boards" style={{ opacity: turning || closed || atBack ? 0 : 1 }} />
        {/* @ts-expect-error react-pageflip má neúplné typy */}
        <HTMLFlipBook
          ref={ref}
          width={width}
          height={height}
          size="fixed"
          showCover
          usePortrait={!spread}
          flippingTime={calm ? 10 : 850}
          maxShadowOpacity={0.45}
          mobileScrollSupport
          className="menu-book cursor-pointer"
          onChangeState={onState}
        >
          {sheets}
        </HTMLFlipBook>
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        {closed ? (
          <button type="button" onClick={next} className="btn-primary min-h-12">
            {t("menuOpen")}
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button type="button" onClick={previous} className="btn-secondary h-12 w-12 !p-0" aria-label={t("menuPrev")}>
              <Arrow flipped />
            </button>
            <button type="button" onClick={() => goTo(1)} className="btn-secondary h-12 !py-0">
              {t("menuContents")}
            </button>
            {atBack ? (
              <button type="button" onClick={() => goTo(0)} className="btn-secondary h-12 !py-0">
                {t("menuClose")}
              </button>
            ) : (
              <button type="button" onClick={next} className="btn-secondary h-12 w-12 !p-0" aria-label={t("menuNext")}>
                <Arrow />
              </button>
            )}
          </div>
        )}
        <p className="min-h-6 text-center text-wood-dark" aria-live="polite">
          {closed ? t("menuOpenHint") : names.join(", ") || t("menuHint")}
        </p>
      </div>
    </div>
  );
}
