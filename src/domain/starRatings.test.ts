import { expect, test } from "vitest";
import { starColour, starTextColour } from "./starRatings";

test("star ratings have osu!'s colours, and those between them are mixed", () => {
  expect(starColour(0)).toBe("#aaaaaa");
  expect(starColour(1.25)).toBe("#4fc0ff");
  // Halfway from #4fc0ff to #4fffd5
  expect(starColour(1.625)).toBe("#4fe0ea");
  expect(starColour(4.9)).toBe("#ff4e6f");
  expect(starColour(12)).toBe("#000000");
});

test("they're rounded to two decimals first", () => {
  expect(starColour(1.2499)).toBe("#4fc0ff");
});

test("their text is dark on the light ones, and in colour on the dark ones", () => {
  expect(starTextColour(5)).toBe("rgb(0 0 0 / 75%)");
  expect(starTextColour(7)).toBe("#ffd966");
  expect(starTextColour(9)).toBe("#f6f05c");
  expect(starTextColour(13)).toBe("#6563de");
});
