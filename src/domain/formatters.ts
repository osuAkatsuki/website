import type { LanguageCode } from "./languages";

/** British English has the day before the month. */
type Language = LanguageCode | "en-GB";

/**
 * Keeps each formatter, because making one takes far longer than using it. There are only as many as there are languages,
 * time zones and ways to format something. The server has one time zone, and a browser has one of its own.
 */
const reuse = <Options, Formatter>(make: (language: Language, options: Options) => Formatter) => {
  const formatters = new Map<string, Formatter>();
  return (language: Language, options: Options): Formatter => {
    const key = language + JSON.stringify(options);
    const existing = formatters.get(key);
    if (existing) return existing;
    const formatter = make(language, options);
    formatters.set(key, formatter);
    return formatter;
  };
};

export const dateTimeFormat = reuse(
  (language, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(language, options),
);

export const numberFormat = reuse(
  (language, options: Intl.NumberFormatOptions) => new Intl.NumberFormat(language, options),
);

export const relativeTimeFormat = reuse(
  (language, options: Intl.RelativeTimeFormatOptions) => new Intl.RelativeTimeFormat(language, options),
);

export const displayNames = reuse(
  (language, options: Intl.DisplayNamesOptions) => new Intl.DisplayNames(language, options),
);
