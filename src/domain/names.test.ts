import { expect, test } from "vitest";
import { nameWidth } from "./names";

test("wide letters make a name wider than narrow ones", () => {
  expect(nameWidth("ill")).toBeLessThan(nameWidth("abc"));
  expect(nameWidth("abc")).toBeLessThan(nameWidth("ABC"));
  expect(nameWidth("ABC")).toBeLessThan(nameWidth("WWW"));
});
