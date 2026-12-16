import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NewsletterActions } from "@/components/newsletter/NewsletterActions";
import { PageHero, PageSection } from "@/components/ui/PageHero";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "newsletter" });
  // Stránka slouží hlavně odkazům z e-mailů, ve vyhledávači nemá co dělat.
  return { title: t("pageTitle"), description: t("pageSubtitle"), robots: { index: false } };
}

export default async function NewsletterPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("newsletter");
  return (
    <>
      <PageHero title={t("pageTitle")} subtitle={t("pageSubtitle")} image="/Fotky/Exterier_Dvur/nove-17-scaled.jpg" />
      <PageSection>
        <div className="max-w-xl">
          <Suspense>
            <NewsletterActions />
          </Suspense>
        </div>
      </PageSection>
    </>
  );
}
