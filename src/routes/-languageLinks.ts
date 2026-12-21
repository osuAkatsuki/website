import { addressIn, type LanguageCode, languages } from "#/domain/languages";
import { websiteUrl } from "#/domain/urls";

/**
 * For the `links` in a page's `head`: the address that search engines show for it in the language that it's shown in,
 * and those of the same page in every language. `path` is the page in English, without what only changes how it shows the
 * same thing, such as "/u/1000" for every mode of that profile. Without a language, the visitor's own is shown.
 */
export const languageLinks = (path: string, language: LanguageCode) => [
  { rel: "canonical", href: websiteUrl + addressIn(path, language) },
  ...languages.map(({ code }) => ({
    rel: "alternate",
    hrefLang: code,
    href: websiteUrl + addressIn(path, code),
  })),
  { rel: "alternate", hrefLang: "x-default", href: websiteUrl + path },
];
