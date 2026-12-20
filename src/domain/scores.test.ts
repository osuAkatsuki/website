import { expect, test } from "vitest";
import { isBest, isPassed } from "./scores";

test.each([
  ["quit", 0, false, false],
  ["failed", 1, false, false],
  ["passed", 2, true, false],
  ["best", 3, true, true],
])("a play that was %s", (_, completed, passed, best) => {
  expect(isPassed(completed)).toBe(passed);
  expect(isBest(completed)).toBe(best);
});
