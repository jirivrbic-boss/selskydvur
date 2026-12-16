import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHero, PageSection } from "@/components/ui/PageHero";
import { pageMeta } from "@/lib/server/page-meta";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => pageMeta(params, "privacy", "/soukromi");

const sections = ["who", "what", "shared", "time", "newsletter", "cookies", "rights"] as const;

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} image="/Fotky/Exterier_Dvur/DSC_7567.jpg" />
      <PageSection>
        <div className="max-w-[70ch] space-y-10">
          {sections.map((name) => (
            <section key={name}>
              <h2 className="text-2xl font-semibold md:text-3xl">{t(`${name}Title`)}</h2>
              <p className="mt-3 whitespace-pre-line text-lg">{t(name)}</p>
            </section>
          ))}
        </div>
      </PageSection>
    </>
  );
}
