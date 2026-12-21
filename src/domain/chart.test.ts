import { expect, test } from "vitest";
import {
  closestPoint,
  linePath,
  logarithmicTicks,
  partsOf,
  placeTime,
  placeValues,
  roundTicks,
} from "./chart";
import { dayLength } from "./time";

test.each([
  [{ min: 628, max: 799 }, [650, 700, 750]],
  [{ min: 15_800, max: 16_300 }, [15_800, 15_900, 16_000, 16_100, 16_200, 16_300]],
  [{ min: 1, max: 1.02 }, [1]],
])("round ticks in %o", (range, ticks) => {
  expect(roundTicks(range, 4)).toEqual(ticks);
});

test.each([
  [{ min: 40, max: 3000 }, [50, 100, 200, 500, 1000, 2000]],
  [{ min: 3, max: 90_000 }, [10, 100, 1000, 10_000]],
])("logarithmic ticks in %o", (range, ticks) => {
  expect(logarithmicTicks(range)).toEqual(ticks);
});

test("the best rank is at the top, and the worst at the bottom", () => {
  const { place } = placeValues([641, 774], "rank");
  expect(place(641)).toBeGreaterThan(0);
  expect(place(641)).toBeLessThan(place(700));
  expect(place(774)).toBeLessThan(100);
});

test("climbing from #2,000 to #1,000 looks as big as from #200 to #100", () => {
  const { place } = placeValues([100, 2000], "rank");
  expect(place(2000) - place(1000)).toBeCloseTo(place(200) - place(100));
});

test("the most pp are at the top", () => {
  const { place, ticks } = placeValues([9000, 9890], "pp");
  expect(place(9890)).toBeLessThan(place(9000));
  expect(ticks.map(({ value }) => value)).toEqual([9000, 9200, 9400, 9600, 9800]);
});

test("the first rank has some room above it, but no tick", () => {
  const { place, ticks } = placeValues([1, 1], "rank");
  expect(place(1)).toBeGreaterThan(0);
  expect(ticks.map(({ value }) => value)).toEqual([1]);
  expect(placeValues([1, 1000], "rank").ticks.map(({ value }) => value)).toEqual([1, 10, 100, 1000]);
});

test("places are rounded, so that servers and browsers agree", () => {
  const { place, ticks } = placeValues([21, 900], "rank");
  for (const y of [place(23), ...ticks.map((tick) => tick.y)]) expect(y).toBe(Number(y.toFixed(2)));
});

test("a rank that never changes is in the middle", () => {
  expect(placeValues([500, 500], "rank").place(500)).toBeCloseTo(50);
});

test("times are placed in percent of the range", () => {
  expect(placeTime(15, { min: 10, max: 30 })).toBe(25);
  expect(placeTime(10, { min: 10, max: 10 })).toBe(100);
});

test("days without anything known split the line", () => {
  const days = [0, 1, 2, 10, 11].map((day) => ({ time: day * dayLength }));
  expect(partsOf(days, 1)).toEqual([days.slice(0, 3), days.slice(3)]);
});

test("weeks only split it where a whole week is missing", () => {
  const weeks = [0, 7, 19, 26, 41, 48].map((day) => ({ time: day * dayLength }));
  expect(partsOf(weeks, 7)).toEqual([weeks.slice(0, 4), weeks.slice(4)]);
});

test.each([
  [-0.2, 0],
  [0.4, 1],
  [0.76, 2],
  [1.3, 2],
])("at %d of the width, the closest point is %d", (place, point) => {
  const points = [0, 30, 80].map((x) => ({ x, y: 0 }));
  expect(closestPoint(place, points)).toBe(point);
});

test("lines are straight from point to point", () => {
  const points = [
    { x: 0, y: 5 },
    { x: 10, y: 20 },
  ];
  expect(linePath(points)).toBe("M0 5L10 20");
});

test.each([
  [[0, 100], "rank"],
  [[Number.NaN, 5], "pp"],
  [[-1, 5], "pp"],
] as const)("%o can't be placed as %s", (values, scale) => {
  expect(() => placeValues(values, scale)).toThrow(RangeError);
});
