"use client";

import Image, { type ImageProps } from "next/image";
import { useSwappedSrc } from "@/components/ui/ImageSwaps";

/** Obrázek webu, který jde v administraci vyměnit. Původní cesta zůstává v data-img-src, podle ní se výměna hledá. */
export default function SiteImage({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  const shown = useSwappedSrc(src);
  return <Image {...props} alt={alt} src={shown} data-img-src={src} />;
}
