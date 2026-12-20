import { expect, test } from "vitest";
import { premiumPeriod, premiumPrice } from "./premium";

test.each([
  [1, "1 month", "5.00"],
  [2, "2 months", "10.00"],
  [36, "36 months", "180.00"],
])("%d months", (months, period, price) => {
  expect(premiumPeriod(months)).toBe(period);
  expect(premiumPrice(months)).toBe(price);
});
