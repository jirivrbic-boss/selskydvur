"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { GoogleReview } from "@/lib/reviews-data";

/** Jedna velká recenze, další na kliknutí. */
export function ReviewQuotes({ reviews }: { reviews: GoogleReview[] }) {
  const t = useTranslations("home");
  const [index, setIndex] = useState(0);
  const review = reviews[index];
  const go = (step: number) => setIndex((i) => (i + step + reviews.length) % reviews.length);

  return (
    <div>
      <figure key={review.id} className="rise-in min-h-[16rem]" aria-live="polite">
        <blockquote lang="cs" className="max-w-[34ch] font-serif text-3xl leading-snug text-wood-deep md:text-[2.6rem] md:leading-[1.2]">
          „{review.text}“
        </blockquote>
        <figcaption className="mt-6 text-lg text-wood-dark">{review.author}</figcaption>
      </figure>
      <div className="mt-8 flex items-center gap-3">
        <button type="button" onClick={() => go(-1)} className="btn-secondary btn-small" aria-label={t("reviewPrev")}>
          ←
        </button>
        <span className="min-w-14 text-center tabular-nums text-wood-dark">
          {index + 1} / {reviews.length}
        </span>
        <button type="button" onClick={() => go(1)} className="btn-secondary btn-small" aria-label={t("reviewNext")}>
          →
        </button>
      </div>
    </div>
  );
}
