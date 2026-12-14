export function StarRating({ rating, size = "md" }: { rating: number; size?: "sm" | "md" | "lg" }) {
  const starSize = size === "lg" ? "h-5 w-5" : size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const starPath =
    "M12 2l2.9 6.26L22 9.27l-5 4.87L18.2 22 12 18.27 5.8 22 7 14.14l-5-4.87 7.1-1.01L12 2z";

  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.min(Math.max(rating - star + 1, 0), 1);

        return (
          <span key={star} className={`relative inline-block ${starSize}`}>
            <svg viewBox="0 0 24 24" className={`${starSize} text-wood-light/40`} fill="currentColor" aria-hidden>
              <path d={starPath} />
            </svg>
            <span
              className="absolute left-0 top-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <svg viewBox="0 0 24 24" className={`${starSize} text-[#d98e12]`} fill="currentColor" aria-hidden>
                <path d={starPath} />
              </svg>
            </span>
          </span>
        );
      })}
    </div>
  );
}
