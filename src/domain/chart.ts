import { dayLength } from "./time";

/** The values at the bottom and the top of a chart, or the other way around. */
export interface Range {
  min: number;
  max: number;
}

/** A place on a chart, in percent from the left and from the top. */
export interface Point {
  x: number;
  y: number;
}

/**
 * Ranks are on a logarithmic scale, with the best at the top, so that climbing from #2,000 to #1,000 looks as big as from
 * #200 to #100. Pp are on a linear one.
 */
export type ValueScale = "rank" | "pp";

/** About this many values have a line and a label. */
const wantedTicks = 4;

/** Ranks that differ by less than this factor have ticks of a linear scale, because 1, 2 and 5 would be too few. */
const logarithmicTicksFrom = 3;

/**
 * Returns round values in a range, such as 650, 700 and 750: 1, 2 or 5 times a power of ten apart, whichever is the
 * closest to the wanted count.
 */
export const roundTicks = ({ min, max }: Range, count: number): number[] => {
  const rough = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const distance = (step: number) => Math.abs(Math.log(step / rough));
  const closest = [2, 5, 10].reduce(
    (best, factor) => (distance(factor * power) < distance(best) ? factor * power : best),
    power,
  );
  // Ranks and pp are whole numbers.
  const step = Math.max(1, closest);
  const first = Math.ceil(min / step);
  const last = Math.floor(max / step);
  return Array.from({ length: Math.max(last - first + 1, 0) }, (_, index) => (first + index) * step);
};

/** Returns 1, 2 and 5 times the powers of ten that are in a range, or only 1 times them if those are too many. */
export const logarithmicTicks = ({ min, max }: Range): number[] => {
  const powers = Array.from(
    { length: Math.floor(Math.log10(max)) - Math.floor(Math.log10(min)) + 1 },
    (_, index) => 10 ** (Math.floor(Math.log10(min)) + index),
  );
  const inRange = powers
    .flatMap((power) => [power, 2 * power, 5 * power])
    .filter((value) => value >= min && value <= max);
  return inRange.length > 2 * wantedTicks
    ? inRange.filter((value) => Number.isInteger(Math.log10(value)))
    : inRange;
};

interface Placed {
  /** Returns how far from the top a value is, in percent. */
  place: (value: number) => number;
  ticks: { value: number; y: number }[];
}

/**
 * Places are rounded, as servers and browsers calculate logarithms differently in the last digits, and both have to
 * show the same.
 */
const roundPlace = (percent: number) => Number(percent.toFixed(2));

/** Returns where values are, with some room above and below them, and the round values that have a line. */
export const placeValues = (values: readonly number[], scale: ValueScale): Placed => {
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  if (!Number.isFinite(lowest) || !Number.isFinite(highest) || lowest < (scale === "rank" ? 1 : 0)) {
    throw new RangeError(`There's no place for ${scale} from ${lowest} to ${highest}.`);
  }
  if (scale === "pp") {
    const room = Math.max(5, (highest - lowest) / 10);
    const range = { min: Math.max(0, lowest - room), max: highest + room };
    const place = (value: number) => roundPlace(100 - ((value - range.min) / (range.max - range.min)) * 100);
    return { place, ticks: roundTicks(range, wantedTicks).map((value) => ({ value, y: place(value) })) };
  }
  // A tenth of the range, at least 2%, in both directions. Even the first rank has some room above it.
  const room = Math.max(Math.log(highest / lowest) / 10, Math.log(1.02));
  const range = {
    min: Number((lowest / Math.exp(room)).toPrecision(8)),
    max: Number((highest * Math.exp(room)).toPrecision(8)),
  };
  const place = (value: number) =>
    roundPlace((Math.log(value / range.min) / Math.log(range.max / range.min)) * 100);
  const ticks =
    range.max / range.min >= logarithmicTicksFrom ? logarithmicTicks(range) : roundTicks(range, wantedTicks);
  return {
    place,
    ticks: ticks.filter((value) => value >= 1).map((value) => ({ value, y: place(value) })),
  };
};

/** Returns how far from the left a time is between two others, in percent. */
export const placeTime = (time: number, { min, max }: Range): number =>
  max === min ? 100 : roundPlace(((time - min) / (max - min)) * 100);

/** Days that are more than this apart don't have a line between them, as nothing is known in between. */
const longestStep = 1.5 * dayLength;

/** Returns the points in parts, which end where nothing is known for more than a day. */
export const partsOf = <T extends { time: number }>(points: readonly T[]): T[][] =>
  points.reduce<T[][]>((parts, point, index) => {
    const before = points[index - 1];
    const part = parts.at(-1);
    if (part && before && point.time - before.time <= longestStep) part.push(point);
    else parts.push([point]);
    return parts;
  }, []);

/**
 * Returns the days that have a label, at midnight in UTC: the first of each month in a few months, and every seventh day
 * back from the last in a few weeks.
 */
export const labelledDays = ({ min, max }: Range): number[] => {
  const last = new Date(max);
  if (max - min > 45 * dayLength) {
    const firsts = [];
    for (let month = new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth())); month.getTime() > min;) {
      firsts.unshift(month.getTime());
      month = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1));
    }
    return firsts;
  }
  const lastDay = Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate());
  return [4, 3, 2, 1].map((weeks) => lastDay - weeks * 7 * dayLength).filter((day) => day > min);
};

/** Returns which point is the closest to a place on a chart, from 0 at the left to 1 at the right. */
export const closestPoint = (place: number, points: readonly Point[]): number => {
  const x = place * 100;
  return points.reduce(
    (closest, point, index) => {
      const distance = Math.abs(point.x - x);
      return distance < closest.distance ? { index, distance } : closest;
    },
    { index: 0, distance: Infinity },
  ).index;
};

/** How far a curve stays level next to a point, compared to the distance to the next one. */
const smoothness = 0.35;

const round = (value: number) => Number(value.toFixed(2));

/** Returns the path of an SVG that goes through all points without corners, and doesn't overshoot any. */
export const smoothPath = (points: readonly Point[]): string =>
  points
    .map(({ x, y }, index) => {
      const end = `${round(x)} ${round(y)}`;
      const before = points[index - 1];
      if (!before) return `M${end}`;
      const bend = (x - before.x) * smoothness;
      return `C${round(before.x + bend)} ${round(before.y)} ${round(x - bend)} ${round(y)} ${end}`;
    })
    .join("");
