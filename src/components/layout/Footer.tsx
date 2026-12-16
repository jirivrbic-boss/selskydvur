import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import Image from "@/components/ui/SiteImage";
import { navItems } from "@/lib/navigation";
import { contact } from "@/lib/contact";
import { decorativeAssets } from "@/lib/assets";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
import { CookieSettingsLink } from "@/components/consent/CookieBar";

export function Footer({ openingHours }: { openingHours?: ReactNode }) {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tContact = useTranslations("contact");
  const year = new Date().getFullYear();
  const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL;

  return (
    <footer className="mt-auto bg-wood-deep text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_auto]">
        <div>
          <Image
            src={decorativeAssets.logo}
            alt="Selský dvůr"
            width={575}
            height={88}
            className="h-9 w-auto brightness-0 invert"
          />
          <p className="mt-5 max-w-xs text-cream/80">{t("about")}</p>
          {openingHours && (
            <div className="mt-5">
              <p className="font-semibold">{tCommon("openingHours")}</p>
              {openingHours}
            </div>
          )}
        </div>

        <ul className="grid grid-cols-2 content-start gap-x-6 gap-y-2 lg:grid-cols-1 xl:grid-cols-2">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-cream/85 hover:text-ochre">
                {tNav(item.key)}
              </Link>
            </li>
          ))}
        </ul>

        <address className="space-y-2 not-italic text-cream/85">
          <p>
            {contact.street}
            <br />
            {contact.city}
          </p>
          <p>
            <a href={contact.phoneHref} className="hover:text-ochre">
              {contact.phone}
            </a>
          </p>
          <p>
            <a href={contact.emailHref} className="hover:text-ochre">
              {contact.email}
            </a>
          </p>
          {facebookUrl && (
            <p>
              <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ochre">
                {tContact("facebook")}
              </a>
            </p>
          )}
        </address>

        <Image
          src={decorativeAssets.stamp}
          alt={t("stamp")}
          width={264}
          height={300}
          className="h-28 w-auto"
        />
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-10">
        <div className="mb-10 max-w-2xl border-t border-cream/15 pt-10">
          <NewsletterForm />
        </div>
        <p className="mb-2 text-sm text-cream/65">{t("partner")}</p>
        <a
          href="https://www.englishstay.cz/"
          target="_blank"
          rel="noopener sponsored"
          className="group flex flex-wrap items-baseline gap-x-5 gap-y-1 rounded-md bg-cream px-6 py-5 text-wood-deep transition-colors hover:bg-ochre"
        >
          <span className="font-serif text-2xl font-semibold">English Stay</span>
          <span className="flex-1 text-lg">{t("partnerText")}</span>
          <span className="font-semibold underline decoration-2 underline-offset-4">englishstay.cz</span>
        </a>
      </div>

      <div className="mx-auto flex max-w-7xl justify-between gap-4 px-5 pb-24 text-sm text-cream/65">
        <p>
          © {year} Selský dvůr Nový Drahov. {t("rights")}.
        </p>
        <p className="flex flex-wrap justify-end gap-x-6 gap-y-1">
          <Link href="/soukromi" className="hover:text-cream">
            {tCommon("privacyLink")}
          </Link>
          <CookieSettingsLink className="hover:text-cream" />
          <Link href="/admin" locale="cs" className="hover:text-cream">
            {t("admin")}
          </Link>
        </p>
      </div>
    </footer>
  );
}
