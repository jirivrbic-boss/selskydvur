import { PageHero, PageSection } from "@/components/ui/PageHero";
import { ReservationWizardLoader } from "@/components/forms/ReservationWizardLoader";
import { contact } from "@/lib/contact";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "reservation" });
  return { title: t("title") };
}

export default async function ReservationPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, tCommon] = await Promise.all([getTranslations("reservation"), getTranslations("common")]);

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={t("subtitle")}
        image="/Fotky/Interier_Restaurace/nove-1-scaled-2.jpg"
      />
      <PageSection>
        <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-20">
          <ReservationWizardLoader />
          <aside className="self-start border-l-8 border-ochre pl-6">
            <h2 className="text-2xl font-semibold">{t("helpTitle")}</h2>
            <p className="mt-2 text-wood-dark">{t("helpText")}</p>
            <p className="mt-3 font-semibold">{tCommon("responseTime")}</p>
            <p className="mt-5 font-serif text-2xl font-semibold">
              <a href={contact.phoneHref} className="hover:text-brick">
                {contact.phone}
              </a>
            </p>
            <p className="mt-1">
              <a href={contact.emailHref} className="text-link">
                {contact.email}
              </a>
            </p>
          </aside>
        </div>
      </PageSection>
    </>
  );
}
