"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { googleMapsReviewsUrl, googleReviews } from "@/lib/reviews-data";
import { StarRating } from "@/components/reviews/StarRating";

const INITIAL_COUNT = 6;

function Avatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-wood-dark text-sm font-semibold text-cream"
      aria-hidden
    >
      {initial}
    </div>
  );
}

export function ReviewsList() {
  const t = useTranslations("reviews");
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const visible = googleReviews.slice(0, visibleCount);
  const hasMore = visibleCount < googleReviews.length;

  return (
    <div>
      <div className="space-y-4">
        {visible.map((review) => (
          <article key={review.id} className="paper-card p-5 md:p-6">
            <div className="flex gap-4">
              <Avatar name={review.author} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h3 className="font-semibold text-wood-deep">{review.author}</h3>
                  {review.isLocalGuide && (
                    <span className="rounded-full bg-wood-light/25 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-wood-dark/70">
                      {t("localGuide")}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <StarRating rating={review.rating} size="sm" />
                  <span className="text-xs text-wood-dark/50">{review.date}</span>
                </div>
                {review.meta && (
                  <p className="mt-1 text-xs text-wood-dark/55">{review.meta}</p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-wood-dark/85">{review.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        {hasMore && (
          <button
            type="button"
            onClick={() => setVisibleCount((c) => Math.min(c + 6, googleReviews.length))}
            className="btn-secondary"
          >
            {t("loadMore")}
          </button>
        )}
        <a
          href={googleMapsReviewsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          {t("viewOnGoogle")}
        </a>
      </div>

      <p className="mt-4 text-center text-xs text-wood-dark/50">{t("sourceNote")}</p>
    </div>
  );
}
