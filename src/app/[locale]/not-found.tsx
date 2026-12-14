import { useTranslations } from "next-intl";
import { PageHero, PageSection } from "@/components/ui/PageHero";
import { Link } from "@/i18n/routing";

export default function NotFound() {
  const t = useTranslations("notFound");
  const tNav = useTranslations("nav");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("text")} image="/Fotky/Exterier_Dvur/DSC_7567.jpg" />
      <PageSection className="flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">{t("home")}</Link>
        <Link href="/kontakt" className="btn-secondary">{tNav("contact")}</Link>
      </PageSection>
    </>
  );
}
