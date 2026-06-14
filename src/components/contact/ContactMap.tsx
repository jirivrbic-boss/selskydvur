import { GOOGLE_MAPS_EMBED_URL, GOOGLE_MAPS_URL } from "@/lib/maps";

type Props = {
  title: string;
  openLabel: string;
};

export function ContactMap({ title, openLabel }: Props) {
  return (
    <div className="overflow-hidden rounded-lg border border-wood-light/30 bg-wood-light/10">
      <iframe
        title={title}
        src={GOOGLE_MAPS_EMBED_URL}
        className="h-72 w-full border-0 md:h-80"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        href={GOOGLE_MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="block border-t border-wood-light/20 px-3 py-2 text-center text-xs text-wood-dark/60 underline hover:text-wood-dark"
      >
        {openLabel}
      </a>
    </div>
  );
}
