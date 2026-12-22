import { displayNames } from "./formatters";
import type { LanguageCode } from "./languages";

/** A player has this "country" until they log in for the first time. */
const unknown = "XX";

/** Their standard names are long, such as "Hong Kong SAR China". */
const hasLongName = new Set(["HK", "MO"]);

/** Flags are files named after the two characters that make up their emoji, such as 1f1e8-1f1e6.svg. */
export const flagUrl = (country: string): string => {
  const characters = Array.from(country.toUpperCase(), (letter) =>
    (letter.charCodeAt(0) + 127397).toString(16),
  );
  return `/static/images/flags/${characters.join("-")}.svg`;
};

export const isKnownCountry = (country: string): boolean =>
  /^[a-z]{2}$/i.test(country) && country.toUpperCase() !== unknown;

/** Returns what a country is called in a language. It's empty if we don't know the player's country. */
export const countryName = (country: string, language: LanguageCode): string => {
  if (!isKnownCountry(country)) return "";
  const code = country.toUpperCase();
  const style = hasLongName.has(code) ? "short" : "long";
  return displayNames(language, { type: "region", style }).of(code) ?? code;
};
