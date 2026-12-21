import { defaultParseSearch } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";
import { defaultLanguage, isLanguageCode, type LanguageCode, matchLanguage } from "#/domain/languages";

const cookie = "language";

/**
 * Returns the language of the address, such as "de" for "/?lang=de", or else the one that somebody chose on the website,
 * or else the one that their browser prefers. The address is read as the router reads it, so that both agree.
 */
export const currentLanguage = createIsomorphicFn()
  .server((): LanguageCode => {
    const search: Record<string, unknown> = defaultParseSearch(getRequestUrl().search);
    if (isLanguageCode(search["lang"])) return search["lang"];
    const chosen = getCookie(cookie);
    return isLanguageCode(chosen) ? chosen : matchLanguage(getRequestHeader("accept-language"));
  })
  .client((): LanguageCode => {
    const { lang } = document.documentElement;
    return isLanguageCode(lang) ? lang : defaultLanguage;
  });

/** Saves the choice for a year, and shows the page in that language, without the one that its address may have. */
export const chooseLanguage = (language: LanguageCode) => {
  document.cookie = `${cookie}=${language};path=/;max-age=31536000;samesite=lax`;
  const address = new URL(window.location.href);
  if (!address.searchParams.has("lang")) {
    window.location.reload();
    return;
  }
  address.searchParams.delete("lang");
  window.location.replace(address);
};
