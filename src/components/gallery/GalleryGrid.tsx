"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { GalleryLightbox } from "@/components/gallery/GalleryLightbox";
import { galleryCategories, getImagePath, type GalleryCategory } from "@/lib/gallery";

export function GalleryGrid() {
  const t = useTranslations("gallery");
  const [active, setActive] = useState<GalleryCategory>("exterior");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const category = galleryCategories[active];

  const imagePaths = useMemo(
    () => category.images.map((filename) => getImagePath(category.folder, filename)),
    [category.folder, category.images]
  );

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {(Object.keys(galleryCategories) as GalleryCategory[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setActive(key);
              setLightboxIndex(null);
            }}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              active === key
                ? "bg-wood-dark text-cream"
                : "bg-wood-light/20 text-wood-dark hover:bg-wood-light/40"
            }`}
          >
            {t(`categories.${key}`)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {category.images.map((filename, index) => (
          <button
            key={filename}
            type="button"
            onClick={() => setLightboxIndex(index)}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-wood-light/30 shadow-sm transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-wood-deep focus-visible:ring-offset-2"
            aria-label={t("openPhoto")}
          >
            <Image
              src={getImagePath(category.folder, filename)}
              alt={filename}
              fill
              className="object-cover transition duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <GalleryLightbox
          images={imagePaths}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      )}
    </div>
  );
}
