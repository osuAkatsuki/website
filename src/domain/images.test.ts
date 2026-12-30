import { expect, test } from "vitest";
import { avatarTypes, canUpload, imageTypes } from "./images";

const megabyte = 1024 * 1024;

test.each([
  ["image/png", 10 * megabyte, true],
  ["image/jpeg", 1, true],
  ["image/png", 10 * megabyte + 1, false],
  ["image/svg+xml", 1, false],
  ["", 1, false],
])("%s with %d bytes: %s", (type, size, expected) => {
  expect(canUpload({ type, size }, imageTypes)).toBe(expected);
});

test("only avatars can be WebPs", () => {
  const file = { type: "image/webp", size: 1 };
  expect([canUpload(file, avatarTypes), canUpload(file, imageTypes)]).toEqual([true, false]);
});
