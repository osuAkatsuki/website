import { dayLength } from "./time";

/** A value at a time, in milliseconds since 1970, such as a rank of a day. */
export interface TimedValue {
  time: number;
  value: number;
}

/**
 * Returns the values of the last days: from the last one that's at least that old, or all of them if there's none. Each
 * day's value is from the start of that day.
 */
export const lastDays = <T extends TimedValue>(days: number, values: readonly T[]): T[] => {
  const last = values.at(-1);
  if (!last) return [];
  const start = values.findLastIndex(({ time }) => time <= last.time - days * dayLength);
  return values.slice(Math.max(start, 0));
};

/** Returns how much a value changed in the last days, or undefined if nothing is known from that long ago. */
export const changeIn = (days: number, values: readonly TimedValue[]): number | undefined => {
  const [first, ...rest] = lastDays(days, values);
  const last = rest.at(-1) ?? first;
  if (!first || !last || first.time > last.time - days * dayLength) return undefined;
  return last.value - first.value;
};
