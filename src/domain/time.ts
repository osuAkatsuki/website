import type { LanguageCode } from "./languages";

/** In milliseconds */
export const dayLength = 86_400_000;

const units = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3600],
  ["minute", 60],
] as const;

type Unit = (typeof units)[number][0];

/** Returns the biggest unit that a time fits into, such as 3 hours. It's undefined below a minute. */
const biggestUnit = (seconds: number): { amount: number; unit: Unit } | undefined => {
  const found = units.find(([, length]) => Math.abs(seconds) >= length);
  return found && { amount: Math.trunc(seconds / found[1]), unit: found[0] };
};

/** Returns when something was, such as "4 years ago". */
export const timeAgo = (date: Date, now: Date, language: LanguageCode): string => {
  const { amount, unit } = biggestUnit((date.getTime() - now.getTime()) / 1000) ?? {
    amount: 0,
    unit: "minute",
  };
  // "now" for anything that has just happened
  const numeric = amount === 0 ? "auto" : "always";
  return new Intl.RelativeTimeFormat(language, { numeric }).format(amount, amount === 0 ? "second" : unit);
};

/**
 * Returns an amount of time as short as possible, such as "3d". Minutes are longer, because "3m" is three
 * months.
 */
export const shortTimeAgo = (date: Date, now: Date, language: LanguageCode): string | undefined => {
  const found = biggestUnit((now.getTime() - date.getTime()) / 1000);
  if (!found) return undefined;
  return new Intl.NumberFormat(language, {
    style: "unit",
    unit: found.unit,
    unitDisplay: found.unit === "minute" ? "short" : "narrow",
  }).format(found.amount);
};

/** Returns an amount of days such as "30d". */
export const formatDays = (days: number, language: LanguageCode): string =>
  new Intl.NumberFormat(language, { style: "unit", unit: "day", unitDisplay: "narrow" }).format(days);

/** Returns an amount of years such as "1y". */
export const formatYears = (years: number, language: LanguageCode): string =>
  new Intl.NumberFormat(language, { style: "unit", unit: "year", unitDisplay: "narrow" }).format(years);

/** Returns an amount of years such as "1 year". */
export const formatYearsInFull = (years: number, language: LanguageCode): string =>
  new Intl.NumberFormat(language, { style: "unit", unit: "year", unitDisplay: "long" }).format(years);

/** Returns an amount of days such as "30 days". */
export const formatDaysInFull = (days: number, language: LanguageCode): string =>
  new Intl.NumberFormat(language, { style: "unit", unit: "day", unitDisplay: "long" }).format(days);

/** profile-history-service records each player once a day, at midnight in this zone. Their days are the same for everybody. */
export const recordsTimeZone = "UTC";

/** Returns a day of the records without its year, such as "Oct 1". */
export const formatDayOfMonth = (date: Date, language: LanguageCode): string =>
  new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    timeZone: recordsTimeZone,
  }).format(date);

/** Returns a month such as "Dec 2017". */
export const formatMonth = (date: Date, language: LanguageCode, timeZone: string): string =>
  new Intl.DateTimeFormat(language, { month: "short", year: "numeric", timeZone }).format(date);

/** Returns a day such as "Mar 9, 2022". */
export const formatDay = (date: Date, language: LanguageCode, timeZone: string): string =>
  new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(date);

/** Returns everything about a time, for those who point at a shorter one. */
export const formatExactTime = (date: Date, language: LanguageCode, timeZone: string): string =>
  new Intl.DateTimeFormat(language, { dateStyle: "long", timeStyle: "long", timeZone }).format(date);

/** Returns a time of the day such as "17:34:59". */
export const formatClock = (date: Date, timeZone: string): string =>
  new Intl.DateTimeFormat("en-GB", { timeStyle: "medium", timeZone }).format(date);

/** Returns a day and the time, such as "27 December 2025 17:34:59". */
export const formatDayAndClock = (date: Date, language: LanguageCode, timeZone: string): string => {
  const day = new Intl.DateTimeFormat(language === "en" ? "en-GB" : language, {
    dateStyle: "long",
    timeZone,
  });
  return `${day.format(date)} ${formatClock(date, timeZone)}`;
};

/** Returns the milliseconds since 1970 of a time in UTC that has no zone, such as "2026-12-21T18:03:54.185131". */
export const utcTime = (text: string): number =>
  // Browsers only have to read up to milliseconds.
  Date.parse(`${text.replace(/(\.\d{3})\d+$/, "$1")}Z`);
