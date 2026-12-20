import { defaultLanguage, type LanguageCode } from "#/domain/languages";
import type { Texts } from "./translate";

// Each is a file of its own, so that a page only loads what it shows, in its own language.
const textFiles = import.meta.glob<Texts>("./translations/*.json", { import: "default" });
const medalFiles = import.meta.glob<Texts>("./medals/*.json", { import: "default" });

const load = async (files: Record<string, () => Promise<Texts>>, path: string, language: LanguageCode) => {
  if (language === defaultLanguage) return {};
  const file = files[`${path}/${language}.json`];
  if (!file) throw new Error(`There are no translations for ${language} in ${path}.`);
  return file();
};

export const loadTexts = (language: LanguageCode): Promise<Texts> =>
  load(textFiles, "./translations", language);

/** Returns the names and descriptions of medals, which come from the API in English. */
export const loadMedalTexts = (language: LanguageCode): Promise<Texts> =>
  load(medalFiles, "./medals", language);
