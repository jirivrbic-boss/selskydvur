export const galleryCategories = {
  exterior: {
    folder: "Exterier_Dvur",
    images: [
      "DSC_7525.jpg",
      "DSC_7537.jpg",
      "DSC_7546.jpg",
      "DSC_7554.jpg",
      "DSC_7562.jpg",
      "DSC_7567.jpg",
      "DSC_7574.jpg",
      "nove-3-scaled.jpg",
      "nove-6-scaled.jpg",
      "nove-7-scaled.jpg",
      "nove-8-scaled.jpg",
      "nove-9-scaled.jpg",
      "nove-10-scaled.jpg",
      "nove-12-scaled.jpg",
      "nove-15-scaled.jpg",
      "nove-17-scaled.jpg",
      "nove-19-scaled.jpg",
      "P1010170-2.jpg",
    ],
  },
  restaurant: {
    folder: "Interier_Restaurace",
    images: [
      "DSC_7502.jpg",
      "nove-23-scaled-2.jpg",
      "nove-24-1-scaled-2.jpg",
    ],
  },
  rooms: {
    folder: "Penzion_Pokoje",
    images: [
      "aDSC_0908.jpg",
      "aDSC_0919.jpg",
      "aDSC_0929.jpg",
      "aDSC_0936.jpg",
      "aDSC_0942.jpg",
      "aDSC_0954.jpg",
      "aDSC_0957.jpg",
      "DSC_7593.jpg",
      "DSC_7597.jpg",
      "DSC_7600.jpg",
      "DSC_7600-2.jpg",
    ],
  },
  events: {
    folder: "Akce",
    images: [
      "aDSC_0844-2.jpg",
      "aDSC_0877-2.jpg",
      "aDSC_0881-2.jpg",
      "DSC_7541-3.jpg",
      "DSC_7543-1-2.jpg",
      "DSC_7552-1.jpg",
    ],
  },
} as const;

export type GalleryCategory = keyof typeof galleryCategories;

export function getImagePath(folder: string, filename: string) {
  return `/Fotky/${folder}/${filename}`;
}
