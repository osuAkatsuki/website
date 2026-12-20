import { expect, test } from "vitest";
import { parseId } from "./ids";

test.each([
  ["1001", 1001],
  ["2147483647", 2147483647],
  ["2147483648", undefined],
  ["99999999999999999999999", undefined],
  ["0", undefined],
  ["-1", undefined],
  ["1e3", undefined],
  ["cmyui", undefined],
  ["", undefined],
])("%j is %s", (text, id) => {
  expect(parseId(text)).toBe(id);
});
