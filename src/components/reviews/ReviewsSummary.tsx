import { useTranslations } from "next-intl";
import { reviewsSummary } from "@/lib/reviews-data";
import { StarRating } from "@/components/reviews/StarRating";

export function ReviewsSummary() {
  const t = useTranslations("reviews");
  const maxCount = Math.max(...Object.values(reviewsSummary.distribution));

  return (
    <div className="paper-card mb-10 p-6 md:p-8">
      <div className="mb-1 flex items-center gap-2">
        <h2 className="font-serif text-xl text-wood-deep">{t("summaryTitle")}</h2>
      </div>
      <p className="mb-6 text-sm text-wood-dark/60">{t("notVerified")}</p>

      <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          {([5, 4, 3, 2, 1] as const).map((stars) => {
            const count = reviewsSummary.distribution[stars];
            const width = `${Math.round((count / maxCount) * 100)}%`;

            return (
              <div key={stars} className="grid grid-cols-[1.5rem_1fr] items-center gap-3">
                <span className="text-sm text-wood-dark/70">{stars}</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-wood-light/25">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center md:min-w-[8rem] md:text-left">
          <p className="font-serif text-5xl font-bold leading-none text-wood-deep">
            {reviewsSummary.average.toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </p>
          <div className="mt-2 flex justify-center md:justify-start">
            <StarRating rating={reviewsSummary.average} size="lg" />
          </div>
          <p className="mt-2 text-sm text-wood-dark/70">
            {t("totalReviews", { count: reviewsSummary.total.toLocaleString("cs-CZ") })}
          </p>
        </div>
      </div>
    </div>
  );
}
