import Image from "next/image";
import { decorativeAssets } from "@/lib/assets";

interface DecorativeAssetProps {
  src: string;
  alt: string;
  className?: string;
  size?: number;
}

export function DecorativeAsset({ src, alt, className = "", size = 80 }: DecorativeAssetProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`object-contain drop-shadow-sm ${className}`}
    />
  );
}

export function RusticDivider() {
  return (
    <div className="relative my-12 flex items-center justify-center gap-4">
      <DecorativeAsset src={decorativeAssets.wheat} alt="" size={48} className="opacity-80" />
      <div className="wood-divider my-0 max-w-xs flex-1" />
      <DecorativeAsset src={decorativeAssets.plant} alt="" size={48} className="opacity-80" />
    </div>
  );
}
