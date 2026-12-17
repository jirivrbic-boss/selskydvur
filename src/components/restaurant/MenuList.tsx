import { useLocale, useTranslations } from "next-intl";
import type { MenuSection } from "@/lib/menu-data";

/** Textová podoba jídelního lístku pro čtečky obrazovky a vyhledávače; vidět je kniha. */
export function MenuList({ sections }: { sections: MenuSection[] }) {
  const t = useTranslations("restaurant");
  const locale = useLocale();

  return (
    <div className="sr-only">
      {sections.map((section) => (
        <section key={section.title.cs}>
          <h2>{section.title[locale] ?? section.title.cs}</h2>
          <ul>
            {section.items.map((item) => (
              <li key={`${item.name.cs}-${item.weight ?? ""}`}>
                {item.name[locale] ?? item.name.cs}
                {item.de && <span lang="de">, {item.de}</span>}, {item.weight}{" "}
                {item.allergens && `(${item.allergens.join(", ")})`} {item.price} Kč
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p>{t("allergensNote")}</p>
    </div>
  );
}
