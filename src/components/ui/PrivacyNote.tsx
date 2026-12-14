import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";

/** Pod každým formulářem, který sbírá kontakt. */
export function PrivacyNote() {
  const t = useTranslations("common");
  return (
    <p className="text-sm text-wood-dark">
      {t("privacyNote")} <Link href="/soukromi" target="_blank" className="underline underline-offset-2">{t("privacyLink")}</Link>
    </p>
  );
}
