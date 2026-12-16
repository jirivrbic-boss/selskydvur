"use client";

import { useMemo, useState } from "react";
import Image from "@/components/ui/SiteImage";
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
            aria-pressed={active === key}
            className="chip"
          >
            {t(`categories.${key}`)}
          </button>
        ))}
      </div>

      <div className="grid grid-flow-dense grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
        {category.images.map((filename, index) => (
          <button
            key={filename}
            type="button"
            onClick={() => setLightboxIndex(index)}
            className={`group relative aspect-[3/2] cursor-pointer overflow-hidden rounded-md ${
              index % 7 === 0 ? "col-span-2 row-span-2" : ""
            }`}
            aria-label={`${t("openPhoto")} ${index + 1}`}
          >
            <Image
              src={getImagePath(category.folder, filename)}
              alt=""
              fill
              className="object-cover transition duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 840px"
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
