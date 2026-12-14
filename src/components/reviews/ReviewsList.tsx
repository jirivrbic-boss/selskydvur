"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { googleMapsReviewsUrl, googleReviews } from "@/lib/reviews-data";
import { StarRating } from "@/components/reviews/StarRating";

const INITIAL_COUNT = 6;

export function ReviewsList() {
  const t = useTranslations("reviews");
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const visible = googleReviews.slice(0, visibleCount);
  const hasMore = visibleCount < googleReviews.length;

  return (
    <div>
      <div className="gap-12 md:columns-2">
        {visible.map((review) => (
          <article key={review.id} className="mb-10 break-inside-avoid border-t border-wood-light pt-5">
            <StarRating rating={review.rating} size="sm" />
            <p lang="cs" className="mt-3 text-lg leading-relaxed">
              {review.text}
            </p>
            <h3 className="mt-3 text-lg font-semibold">{review.author}</h3>
            <p className="text-sm text-wood-dark">
              {review.date}
              {review.isLocalGuide && `, ${t("localGuide")}`}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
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

      <p className="mt-4 text-sm text-wood-dark">{t("sourceNote")}</p>
    </div>
  );
}
