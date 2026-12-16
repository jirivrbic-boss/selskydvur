import { galleryCategories, getImagePath } from "@/lib/gallery";

/** Nahraná fotka se ukládá přímo do databáze, jeden záznam má strop zhruba 1 MB. */
export const MAX_PHOTO_BYTES = 900_000;

export interface Photo {
  id: string;
  name: string;
  width: number;
  height: number;
  url: string;
}

export const photoUrl = (id: string) => `/api/foto/${id}`;

/** Obrázek, který smí na webu stát: fotka ze složky webu, nebo nahraná fotka. */
export const isSitePath = (path: string) => /^\/(Fotky\/[\w\-./]+\.(jpe?g|png|webp)|api\/foto\/[A-Za-z0-9]{10,40})$/i.test(path) && !path.includes("..");

/** Fotky, které jsou na webu od začátku. */
export const sitePhotos = Object.values(galleryCategories).flatMap((category) =>
  category.images.map((file) => getImagePath(category.folder, file))
);
