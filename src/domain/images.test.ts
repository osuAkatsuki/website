import { expect, test } from "vitest";
import { canUpload } from "./images";

const megabyte = 1024 * 1024;

test.each([
  ["image/png", 10 * megabyte, true],
  ["image/jpeg", 1, true],
  ["image/webp", 1, true],
  ["image/png", 10 * megabyte + 1, false],
  ["image/svg+xml", 1, false],
  ["", 1, false],
])("%s with %d bytes: %s", (type, size, expected) => {
  expect(canUpload({ type, size })).toBe(expected);
});
