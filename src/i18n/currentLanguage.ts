import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader } from "@tanstack/react-start/server";
import { defaultLanguage, isLanguageCode, type LanguageCode, matchLanguage } from "#/domain/languages";

const cookie = "language";

/** Returns the language that somebody chose on the website, or the one that their browser prefers. */
export const currentLanguage = createIsomorphicFn()
  .server((): LanguageCode => {
    const chosen = getCookie(cookie);
    return isLanguageCode(chosen) ? chosen : matchLanguage(getRequestHeader("accept-language"));
  })
  .client((): LanguageCode => {
    const { lang } = document.documentElement;
    return isLanguageCode(lang) ? lang : defaultLanguage;
  });

/** Saves the choice for a year, and shows the page in that language. */
export const chooseLanguage = (language: LanguageCode) => {
  document.cookie = `${cookie}=${language};path=/;max-age=31536000;samesite=lax`;
  window.location.reload();
};
