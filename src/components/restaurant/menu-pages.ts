import type { MenuItem, MenuSection } from "@/lib/menu-data";

export interface PagePart {
  section: MenuSection;
  items: MenuItem[];
  continued: boolean;
}

export interface SectionHeights {
  header: number;
  items: number[];
}

/** Mezera mezi dvěma sekcemi na jedné straně. */
export const SECTION_GAP = 24;

/**
 * Rozloží jídla na strany podle skutečné výšky řádků, takže se nic neuřízne
 * ani po úpravě ceníku. Nadpis nikdy nezůstane dole na straně sám.
 */
export function paginate(sections: MenuSection[], heights: SectionHeights[], pageHeight: number): PagePart[][] {
  const pages: PagePart[][] = [];
  let free = 0;

  sections.forEach((section, s) => {
    const { header, items } = heights[s];
    const opening = header + items.slice(0, 2).reduce((sum, h) => sum + h, 0);
    let part: PagePart | null = null;

    const start = (continued: boolean) => {
      part = { section, items: [], continued };
      if (!continued && pages.length > 0 && free >= SECTION_GAP + opening) {
        pages[pages.length - 1].push(part);
        free -= SECTION_GAP + header;
      } else {
        pages.push([part]);
        free = pageHeight - header;
      }
      return part;
    };

    part = start(false);
    section.items.forEach((item, i) => {
      if (items[i] > free && part!.items.length > 0) part = start(true);
      part!.items.push(item);
      free -= items[i];
    });
  });

  return pages;
}
