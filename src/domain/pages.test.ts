import { expect, test } from "vitest";
import { isSamePage } from "./pages";

test.each([
  ["/u/1001", "/u/1001", true],
  ["/b/315", "/b/316", true],
  ["/u/1001", "/u/1002", false],
  ["/b/315", "/u/315", false],
  ["/clans", "/clans/create", false],
])("%s and %s", (from, to, expected) => {
  expect(isSamePage(from, to)).toBe(expected);
});
