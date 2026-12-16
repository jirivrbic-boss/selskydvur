/** Složka v projektu, kam se dávají nové fotky. Po nasazení se samy objeví ve výběru v Opravě stránek. */
export const NEW_PHOTOS_FOLDER = "public/Fotky/Nove";

export interface PhotoFolder {
  folder: string;
  photos: string[];
}

/** Obrázek, který smí na webu stát: jen fotka ze složky Fotky. */
export const isSitePath = (path: string) => /^\/Fotky\/[^?#<>"\\]+\.(jpe?g|png|webp|avif)$/i.test(path) && !path.includes("..");
