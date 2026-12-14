import { createTranslator } from "next-intl";

const placeholders = (text: string) => [...new Set([...text.matchAll(/\{\s*(\w+)/g)].map((m) => m[1]))].sort();

/** Vrátí chybu, když by text na webu nešel zobrazit. Značky v {závorkách} musí zůstat stejné. */
export function textProblem(original: string, text: string): string | null {
  const expected = original.match(/plural/) ? placeholders(original).slice(0, 1) : placeholders(original);
  const names = placeholders(original);
  const given = placeholders(text);
  const missing = expected.filter((name) => !given.includes(name));
  if (missing.length) return `Chybí ${missing.map((name) => `{${name}}`).join(", ")}. Web sem doplňuje údaj, nechte to v textu.`;
  if (given.some((name) => !names.includes(name))) return "Složené závorky patří jen k údajům, které doplňuje web.";

  let failed = false;
  const translate = createTranslator({ locale: "cs", messages: { text }, onError: () => (failed = true), getMessageFallback: () => "" });
  translate("text" as never, Object.fromEntries(names.map((name) => [name, 2])) as never);
  return failed ? "Text obsahuje znaky, které web neumí zobrazit. Vynechte < > { }." : null;
}
