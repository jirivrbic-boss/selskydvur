import { GOOGLE_MAPS_EMBED_URL, GOOGLE_MAPS_URL } from "@/lib/maps";

type Props = {
  title: string;
  openLabel: string;
};

export function ContactMap({ title, openLabel }: Props) {
  return (
    <div className="overflow-hidden rounded-md bg-paper">
      <iframe
        title={title}
        src={GOOGLE_MAPS_EMBED_URL}
        className="h-80 w-full border-0 md:h-[26rem]"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        href={GOOGLE_MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-link block px-4 py-3"
      >
        {openLabel}
      </a>
    </div>
  );
}
