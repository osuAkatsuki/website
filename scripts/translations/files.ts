import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { defaultLanguage, languages } from "../../src/domain/languages.ts";
import { parseRichText } from "../../src/i18n/richText.ts";

/** The languages that need translations, which are all but English. */
export const translatedLanguages = languages.filter(({ code }) => code !== defaultLanguage);

/** The folders in src/i18n: the website's texts, and those of medals, which come from the API. */
export type Kind = "translations" | "medals";

/** Translations by their English text. */
export type Translations = Record<string, string>;

const path = (kind: Kind, language: string) => `src/i18n/${kind}/${language}.json`;

export const readTranslations = (kind: Kind, language: string): Translations => {
  const file = path(kind, language);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Translations) : {};
};

export const writeTranslations = (kind: Kind, language: string, translations: Translations) => {
  const sorted = Object.fromEntries(Object.entries(translations).sort(([a], [b]) => (a < b ? -1 : 1)));
  writeFileSync(path(kind, language), `${JSON.stringify(sorted, null, 2)}\n`);
};

const parts = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).sort().join(" ");

/** Returns why a translation can't take the place of the English text, if it can't. */
export const findMistake = (english: string, translation: string): string | undefined => {
  if (translation.trim() === "") return "it's empty";
  for (const [name, pattern] of [
    ["values", /\{\{.*?\}\}/g],
    ["tags", /<[^>]*>/g],
  ] as const) {
    const [expected, actual] = [parts(english, pattern), parts(translation, pattern)];
    if (expected !== actual) return `its ${name} should be "${expected}", but are "${actual}"`;
  }
  try {
    parseRichText(translation);
  } catch (error) {
    return String(error);
  }
  return undefined;
};
