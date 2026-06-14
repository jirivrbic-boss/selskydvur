import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import Image from "next/image";

export function Footer() {
  const t = useTranslations("footer");
  const tContact = useTranslations("contact");
  const year = new Date().getFullYear();
  const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL;

  return (
    <footer className="mt-auto border-t-4 border-wood-dark bg-wood-deep text-cream">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <Image
            src="/Fotky/Grafika_Assets/logo_cz.png"
            alt="Selský dvůr"
            width={140}
            height={42}
            className="mb-4 h-10 w-auto brightness-110"
          />
          <p className="text-sm text-cream/80">
            Restaurace a penzion v Novém Drahově u Skalné
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-serif text-lg text-wood-light">{tContact("title")}</h3>
          <ul className="space-y-2 text-sm text-cream/90">
            <li>{tContact("address")}</li>
            {facebookUrl && (
              <li>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-wood-light/50 hover:text-wood-light"
                >
                  {tContact("facebook")}
                </a>
              </li>
            )}
          </ul>
        </div>

        <div className="flex flex-col items-start gap-2">
          <Image
            src="/Fotky/Grafika_Assets/turisticka_znamka.png"
            alt="Turistická známka"
            width={80}
            height={80}
            className="rounded-full"
          />
        </div>
      </div>

      <div className="border-t border-wood-dark/50 px-4 py-4 text-center text-xs text-cream/60">
        <p>
          © {year} Selský dvůr Nový Drahov. {t("rights")}.
        </p>
        <Link
          href="/admin"
          className="mt-1 inline-block opacity-30 transition hover:opacity-60"
        >
          ·
        </Link>
      </div>
    </footer>
  );
}
