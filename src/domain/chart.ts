/** The values at the bottom and the top of a chart, or the other way around. */
export interface Range {
  min: number;
  max: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Returns a range with some room around the values: a fifth of their range, but at least 5. */
export const rangeAround = (values: readonly number[], lowest: number): Range => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const room = Math.max(5, Math.ceil((max - min) / 5));
  return { min: Math.max(lowest, min - room), max: max + room };
};

/** Returns evenly spaced values from the minimum to the maximum. */
export const ticksOf = ({ min, max }: Range, count: number): number[] =>
  Array.from({ length: count }, (_, index) => min + ((max - min) * index) / (count - 1));

/** Returns where a value is between the minimum and the maximum, in percent. */
export const percentOf = (value: number, { min, max }: Range): number => ((value - min) / (max - min)) * 100;

interface Scale {
  /** The lowest value that there can be. */
  lowest: number;
  /** Whether low values are at the top, as for ranks. */
  lowIsTop: boolean;
}

/**
 * Returns where the points and ticks of a chart are, in percent from the left and from the top. The points have the same
 * distance from each other, and the ticks start at the top.
 */
export const placeValues = (values: readonly number[], { lowest, lowIsTop }: Scale) => {
  const range = rangeAround(values, lowest);
  const fromTop = (value: number) => (lowIsTop ? percentOf(value, range) : 100 - percentOf(value, range));
  const steps = Math.max(values.length - 1, 1);
  return {
    points: values.map((value, index): Point => ({ x: (index / steps) * 100, y: fromTop(value) })),
    ticks: ticksOf(range, 5)
      .map((value) => ({ value, y: fromTop(value) }))
      .toSorted((a, b) => a.y - b.y),
  };
};

/** Returns which of a chart's points is the closest to a place on it, from 0 at the left to 1 at the right. */
export const closestPoint = (place: number, points: number): number =>
  Math.min(Math.max(Math.round(place * (points - 1)), 0), points - 1);

/** How far a curve stays level next to a point, compared to the distance to the next one. */
const smoothness = 0.35;

const round = (value: number) => Number(value.toFixed(2));

/** Returns the path of an SVG that goes through all points without corners. */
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
