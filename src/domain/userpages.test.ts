import { expect, test } from "vitest";
import { isTooLongForUserpage } from "./userpages";

test("the length of a userpage is counted in bytes", () => {
  expect(isTooLongForUserpage("a".repeat(65_535))).toBe(false);
  expect(isTooLongForUserpage("a".repeat(65_536))).toBe(true);
  expect(isTooLongForUserpage("ä".repeat(32_767))).toBe(false);
  expect(isTooLongForUserpage("ä".repeat(32_768))).toBe(true);
});
