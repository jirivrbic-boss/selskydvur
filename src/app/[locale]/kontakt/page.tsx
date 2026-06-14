import { PageHero, PageSection } from "@/components/ui/PageHero";
import { ContactInquiryFormLoader } from "@/components/contact/ContactInquiryFormLoader";
import { ContactMap } from "@/components/contact/ContactMap";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("title") };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL;

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <PageSection>
        <div className="grid gap-8 md:grid-cols-2">
          <div className="paper-card space-y-4">
            <div>
              <h3 className="font-serif text-lg text-wood-deep">{t("address")}</h3>
              <p className="text-wood-dark/90">Nový Drahov 5</p>
              <p className="text-wood-dark/90">351 34 Skalná</p>
              <p className="text-wood-dark/90">Czech Republic</p>
            </div>
            <div>
              <h3 className="font-serif text-lg text-wood-deep">{t("phone")}</h3>
              <a href="tel:+420354542449" className="text-brick hover:underline">
                +420 354 542 449
              </a>
            </div>
            <div>
              <h3 className="font-serif text-lg text-wood-deep">{t("email")}</h3>
              <a href="mailto:info@bauernhof.cz" className="text-brick hover:underline">
                info@bauernhof.cz
              </a>
            </div>
            {facebookUrl && (
              <div>
                <h3 className="font-serif text-lg text-wood-deep">{t("facebook")}</h3>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brick underline hover:text-wood-dark"
                >
                  facebook.com/selskydvurnovydrahov
                </a>
              </div>
            )}
          </div>

          <div className="paper-card">
            <h3 className="mb-4 font-serif text-xl text-wood-deep">{t("directionsTitle")}</h3>
            <p className="text-sm leading-relaxed text-wood-dark/90">{t("directionsText")}</p>
            <div className="mt-5">
              <ContactMap title={t("mapTitle")} openLabel={t("openMaps")} />
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-lg">
          <ContactInquiryFormLoader />
        </div>
      </PageSection>
    </>
  );
}
