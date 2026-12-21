import { expect, test } from "vitest";
import { milestoneAfter, premiumPeriod, premiumPrice } from "./premium";

test.each([
  [1, "1 month", "5.00"],
  [2, "2 months", "10.00"],
  [36, "36 months", "180.00"],
])("%d months", (months, period, price) => {
  expect(premiumPeriod(months)).toBe(period);
  expect(premiumPrice(months)).toBe(price);
});

test.each([
  [0, undefined],
  [5, undefined],
  [6, 6],
  [11, 6],
  [12, 12],
  [24, 24],
  [100, 24],
])("%d months of Akatsuki+ reach the milestone %s", (months, milestone) => {
  expect(milestoneAfter(months)).toBe(milestone);
});
