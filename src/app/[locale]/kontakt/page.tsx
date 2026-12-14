import { PageHero, PageSection } from "@/components/ui/PageHero";
import { ContactInquiryForm } from "@/components/contact/ContactInquiryForm";
import { ContactMap } from "@/components/contact/ContactMap";
import { contact } from "@/lib/contact";
import { OpeningHours } from "@/components/ui/OpeningHours";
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
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Exterier_Dvur/DSC_7567.jpg"
      />
      <PageSection>
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <address className="font-serif text-2xl font-semibold not-italic leading-snug md:text-3xl">
              <p>
                {contact.street}
                <br />
                {contact.city}
              </p>
              <p className="mt-5">
                <a href={contact.phoneHref} className="hover:text-brick">
                  {contact.phone}
                </a>
              </p>
              <p>
                <a href={contact.emailHref} className="hover:text-brick">
                  {contact.email}
                </a>
              </p>
            </address>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={contact.phoneHref} className="btn-primary">
                {t("call")}
              </a>
              <a href={contact.emailHref} className="btn-secondary">
                {t("writeUs")}
              </a>
              {facebookUrl && (
                <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="text-link ml-2">
                  {t("facebook")}
                </a>
              )}
            </div>
            <OpeningHours locale={locale} className="mt-12" />
            <h2 className="mt-12 text-3xl font-semibold">{t("directionsTitle")}</h2>
            <p className="mt-3 max-w-[60ch] text-wood-dark">{t("directionsText")}</p>
          </div>
          <ContactInquiryForm />
        </div>
        <div className="mt-16">
          <ContactMap title={t("mapTitle")} openLabel={t("openMaps")} />
        </div>
      </PageSection>
    </>
  );
}
