"use client";

import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import HTMLFlipBook from "react-pageflip";
import { useLocale, useTranslations } from "next-intl";
import { getMenuPages, type MenuItem, type MenuSection } from "@/lib/menu-data";
import type { Locale } from "@/i18n/config";

const PAGE_WIDTH = 380;
const PAGE_HEIGHT = 700;
const BOOK_SPREAD_WIDTH = PAGE_WIDTH * 2;

type PageFlipApi = {
  flipNext: () => void;
  flipPrev: () => void;
  turnToPage: (page: number) => void;
  getPageCount: () => number;
  getCurrentPageIndex: () => number;
};

function MenuPageHeader({
  section,
  locale,
  compact,
  continuedLabel,
}: {
  section: MenuSection;
  locale: Locale;
  compact: boolean;
  continuedLabel?: string;
}) {
  const title = section.title[locale] ?? section.title.cs;

  return (
    <div className={`shrink-0 border-b border-wood-light/40 pb-2 ${compact ? "mb-2" : "mb-4 pb-3"}`}>
      {section.subtitle ? (
        <h3 className={`text-center font-serif italic text-wood-deep ${compact ? "text-base" : "text-lg"}`}>
          {section.subtitle}
          {section.continued && continuedLabel && (
            <span className="mt-0.5 block text-sm not-italic text-wood-dark/55">{continuedLabel}</span>
          )}
        </h3>
      ) : (
        <h3 className={`font-serif text-wood-deep ${compact ? "text-lg" : "text-xl"}`}>
          {title}
          {section.continued && continuedLabel && (
            <span className="mt-0.5 block text-sm font-normal not-italic text-wood-dark/55">
              {continuedLabel}
            </span>
          )}
        </h3>
      )}
    </div>
  );
}

function MenuItemRow({ item, locale, compact }: { item: MenuItem; locale: Locale; compact: boolean }) {
  const name = item.name[locale] ?? item.name.cs;

  return (
    <li
      className={`grid grid-cols-[2.5rem_1fr_auto] items-start gap-x-2 border-b border-wood-light/15 last:border-0 ${
        compact ? "py-1.5" : "py-2.5"
      }`}
    >
      <span className="text-[10px] font-medium text-wood-dark/60">{item.weight ?? ""}</span>
      <div className="min-w-0">
        <p className={`font-semibold leading-snug text-wood-deep ${compact ? "text-xs" : "text-sm"}`}>{name}</p>
        {item.allergens && item.allergens.length > 0 && (
          <p className="text-[10px] text-wood-dark/50">({item.allergens.join(", ")})</p>
        )}
        {item.de && (
          <p className={`mt-0.5 italic leading-snug text-wood-dark/65 ${compact ? "text-[10px]" : "text-xs"}`}>
            {item.de}
          </p>
        )}
      </div>
      <span className={`whitespace-nowrap font-serif text-brick ${compact ? "text-xs" : "text-sm"}`}>
        {item.price},-
      </span>
    </li>
  );
}

const MenuContentPage = forwardRef<
  HTMLDivElement,
  { section: MenuSection; locale: Locale; continuedLabel?: string }
>(function MenuContentPage({ section, locale, continuedLabel }, ref) {
  const compact = section.items.length > 8;

  return (
    <div ref={ref} className="menu-page" data-density="hard">
      <MenuPageHeader section={section} locale={locale} compact={compact} continuedLabel={continuedLabel} />
      <ul className="min-h-0 flex-1">
        {section.items.map((item, ii) => (
          <MenuItemRow key={ii} item={item} locale={locale} compact={compact} />
        ))}
      </ul>
    </div>
  );
});

function NavArrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      {direction === "left" ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      )}
    </svg>
  );
}

export function MenuBook() {
  const t = useTranslations("restaurant");
  const locale = useLocale() as Locale;
  const bookRef = useRef<{ pageFlip: () => PageFlipApi }>(null);
  const [page, setPage] = useState(0);
  const menuPages = useMemo(() => getMenuPages(), []);
  const [pageCount, setPageCount] = useState(menuPages.length);
  const [ready, setReady] = useState(false);

  const pages = useMemo(
    () =>
      menuPages.map((section, pi) => (
        <MenuContentPage
          key={`page-${pi}-${section.title.cs}${section.continued ? "-c" : ""}`}
          section={section}
          locale={locale}
          continuedLabel={section.continued ? t("menuContinued") : undefined}
        />
      )),
    [locale, menuPages, t]
  );

  const onInit = useCallback(() => {
    const flip = bookRef.current?.pageFlip();
    if (flip) {
      setPageCount(flip.getPageCount());
      setPage(flip.getCurrentPageIndex());
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const flip = bookRef.current?.pageFlip();
    if (flip) {
      setPageCount(flip.getPageCount());
      setPage(flip.getCurrentPageIndex());
    }
  }, [pages, ready]);

  const flipPrev = useCallback(() => {
    const flip = bookRef.current?.pageFlip();
    if (!flip) return;

    const current = flip.getCurrentPageIndex();
    const total = flip.getPageCount();

    if (current <= 0) {
      flip.turnToPage(total - 1);
      setPage(total - 1);
    } else {
      flip.flipPrev();
    }
  }, []);

  const flipNext = useCallback(() => {
    const flip = bookRef.current?.pageFlip();
    if (!flip) return;

    const current = flip.getCurrentPageIndex();
    const total = flip.getPageCount();

    if (current >= total - 1) {
      flip.turnToPage(0);
      setPage(0);
    } else {
      flip.flipNext();
    }
  }, []);

  const onFlip = useCallback((e: { data: number }) => {
    setPage(e.data);
  }, []);

  return (
    <div className="flex w-full flex-col items-center">
      <div className="w-full overflow-x-auto pb-2">
        <div
          className="menu-book-shell menu-book-spread mx-auto shadow-2xl"
          style={{ width: BOOK_SPREAD_WIDTH, height: PAGE_HEIGHT }}
        >
        {/* @ts-expect-error react-pageflip types are incomplete */}
        <HTMLFlipBook
          ref={bookRef}
          width={PAGE_WIDTH}
          height={PAGE_HEIGHT}
          size="fixed"
          drawShadow={true}
          usePortrait={false}
          showCover={false}
          mobileScrollSupport={true}
          className="menu-book"
          onFlip={onFlip}
          onInit={onInit}
        >
          {pages}
        </HTMLFlipBook>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={flipPrev}
            disabled={!ready}
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-wood-light/40 bg-paper text-wood-deep shadow-sm transition hover:border-wood-dark hover:bg-wood-light/20 disabled:opacity-40"
            aria-label={t("menuPrev")}
          >
            <NavArrow direction="left" />
          </button>
          <span className="min-w-[4rem] text-center text-sm tabular-nums text-wood-dark/60">
            {page + 1} / {pageCount}
          </span>
          <button
            type="button"
            onClick={flipNext}
            disabled={!ready}
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-wood-light/40 bg-paper text-wood-deep shadow-sm transition hover:border-wood-dark hover:bg-wood-light/20 disabled:opacity-40"
            aria-label={t("menuNext")}
          >
            <NavArrow direction="right" />
          </button>
        </div>
        <p className="text-sm text-wood-dark/70">{t("menuHint")}</p>
      </div>
    </div>
  );
}
