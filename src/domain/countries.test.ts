import { expect, test } from "vitest";
import { countryName, flagUrl } from "./countries";

test("flags are named after their emoji", () => {
  expect(flagUrl("ca")).toBe("/static/images/flags/1f1e8-1f1e6.svg");
});

test.each([
  ["CA", "en", "Canada"],
  ["de", "pl", "Niemcy"],
  ["HK", "en", "Hong Kong"],
  ["US", "en", "United States"],
  ["XK", "en", "Kosovo"],
  ["XX", "en", ""],
  ["", "en", ""],
] as const)("%s in %s is %s", (code, language, expected) => {
  expect(countryName(code, language)).toBe(expected);
});
