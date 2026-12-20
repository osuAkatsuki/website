import { expect, test } from "vitest";
import { safeRedirect } from "./redirects";

test.each([
  ["/settings", "/settings"],
  ["/u/1000?mode=1&rx=2#scores", "/u/1000?mode=1&rx=2#scores"],
  ["/doc/rules?to=https://example.com", "/doc/rules?to=https://example.com"],
  ["/settings/../friends", "/friends"],
])("%s is on our website", (address, expected) => {
  expect(safeRedirect(address)).toBe(expected);
});

test.each([
  "",
  "settings",
  "https://example.com",
  "https:/example.com",
  "javascript:alert(1)",
  " //example.com",
  "//example.com",
  "///example.com",
  "/\\example.com",
  "\\\\example.com",
  "/\t/example.com",
  "/\n/example.com",
  "/\r\\example.com",
  "/.//example.com",
  "/..//example.com",
  "/%2e//example.com",
  "/a/..//example.com",
  "/.\\/example.com",
  "//akatsuki.invalid@example.com",
  "//[",
])("%j isn't", (address) => {
  expect(safeRedirect(address)).toBeUndefined();
});
