/** Returns a number as the website always shows it, such as "31,572". */
export const formatNumber = (value: number): string => value.toLocaleString("en-US");

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** Returns a big number in short, such as "120.9B" for 120,884,100,442. */
export const formatCompact = (value: number): string => compact.format(value);

/** Returns an accuracy such as "97.08%". */
export const formatPercent = (value: number): string => `${value.toFixed(2)}%`;

/** Returns a length such as "3:05" or "1:02:09". */
export const formatLength = (seconds: number): string => {
  const twoDigits = (value: number) => String(value).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const rest = twoDigits(Math.floor(seconds) % 60);
  return hours > 0 ? `${hours}:${twoDigits(minutes)}:${rest}` : `${minutes}:${rest}`;
};

/** Splits a length for texts such as "317d 21h 43m". */
export const daysHoursMinutes = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
};
