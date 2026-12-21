import { expect, test } from "vitest";
import { changeIn, lastDays } from "./history";
import { dayLength } from "./time";

const values = [100, 90, 80, 70].map((value, day) => ({ time: day * dayLength, value }));

test("the last days start with the last value that's old enough", () => {
  expect(lastDays(2, values)).toEqual(values.slice(1));
  expect(lastDays(1.5, values)).toEqual(values.slice(1));
  expect(lastDays(10, values)).toEqual(values);
  expect(lastDays(2, [])).toEqual([]);
});

test("a change is from the first of the last days", () => {
  expect(changeIn(2, values)).toBe(-20);
  expect(changeIn(3, values)).toBe(-30);
});

test("there's no change without a value that's old enough", () => {
  expect(changeIn(4, values)).toBeUndefined();
  expect(changeIn(1, values.slice(0, 1))).toBeUndefined();
});
