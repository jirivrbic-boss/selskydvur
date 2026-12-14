import { Need } from "@/components/admin/AdminUi";
import { TextsPanel } from "@/components/admin/TextsPanel";
import { locales, type Locale } from "@/i18n/config";
import { getDefaultMessages, type Tree } from "@/i18n/messages";

export default async function Page() {
  const entries = await Promise.all(locales.map(async (locale) => [locale, await getDefaultMessages(locale)] as const));
  return (
    <Need permission="texts">
      <TextsPanel defaults={Object.fromEntries(entries) as Record<Locale, Tree>} />
    </Need>
  );
}
