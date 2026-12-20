import { describe, expect, test } from "vitest";
import { chosenAfterKey, isSearchKey } from "./search";

describe("chosenAfterKey", () => {
  test.each([
    ["ArrowDown", -1, 0],
    ["ArrowDown", 0, 1],
    ["ArrowDown", 2, 2],
    ["ArrowUp", -1, -1],
    ["ArrowUp", 0, 0],
    ["ArrowUp", 1, 0],
    ["ArrowUp", 2, 1],
  ] as const)("%s at %i of three leads to %i", (key, chosen, next) => {
    expect(chosenAfterKey(key, chosen, 3)).toBe(next);
  });
  test("chooses nothing without results", () => {
    expect(chosenAfterKey("ArrowDown", -1, 0)).toBe(-1);
  });
});

describe("isSearchKey", () => {
  test.each([
    { key: "s", code: "KeyS" },
    { key: "S", code: "KeyS" },
    { key: "s", code: "Semicolon" }, // Dvorak
    { key: "ы", code: "KeyS" },
  ])("accepts $key", (event) => {
    expect(isSearchKey(event)).toBe(true);
  });
  test.each([
    { key: "o", code: "KeyS" }, // Dvorak
    { key: "Enter", code: "Enter" },
  ])("refuses $key", (event) => {
    expect(isSearchKey(event)).toBe(false);
  });
});
