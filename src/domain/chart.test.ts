import { expect, test } from "vitest";
import { closestPoint, percentOf, placeValues, rangeAround, smoothPath, ticksOf } from "./chart";

test.each([
  ["a fifth of room", [653, 774], 1, { min: 628, max: 799 }],
  ["some room around a value that never changes", [100, 100], 0, { min: 95, max: 105 }],
  ["no ranks better than the first", [1, 3], 1, { min: 1, max: 8 }],
])("%s", (_, values, lowest, range) => {
  expect(rangeAround(values, lowest)).toEqual(range);
});

test("ticks go from the minimum to the maximum", () => {
  expect(ticksOf({ min: 0, max: 100 }, 5)).toEqual([0, 25, 50, 75, 100]);
});

test("values are placed in percent of the range", () => {
  expect(percentOf(15, { min: 10, max: 30 })).toBe(25);
});

test("the best rank and the most pp are at the top", () => {
  const ranks = placeValues([5, 1], { lowest: 1, lowIsTop: true });
  expect(ranks.points).toEqual([
    { x: 0, y: (4 / 9) * 100 },
    { x: 100, y: 0 },
  ]);
  expect(ranks.ticks[0]).toEqual({ value: 1, y: 0 });
  const pp = placeValues([0, 5], { lowest: 0, lowIsTop: false });
  expect(pp.points).toEqual([
    { x: 0, y: 100 },
    { x: 100, y: 50 },
  ]);
  expect(pp.ticks[0]).toEqual({ value: 10, y: 0 });
});

test("a single value is at the left", () => {
  expect(placeValues([7], { lowest: 0, lowIsTop: false }).points).toEqual([{ x: 0, y: 50 }]);
});

test.each([
  [-0.2, 0],
  [0.4, 1],
  [0.76, 2],
  [1.3, 3],
])("at %d of the width, the closest of four points is %d", (place, point) => {
  expect(closestPoint(place, 4)).toBe(point);
});

test("a curve starts and ends level at each point", () => {
  const points = [
    { x: 0, y: 5 },
    { x: 10, y: 20 },
  ];
  expect(smoothPath(points)).toBe("M0 5C3.5 5 6.5 20 10 20");
});
