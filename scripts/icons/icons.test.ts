import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { findIcons, folder, makeIcons } from "./icons.ts";

// If one of these fails, run: pnpm icons
describe("the icons that our code uses have styles and fonts", () => {
  const { fonts, styles } = makeIcons();

  test.each(Object.entries(styles))("%s", (name, css) => {
    expect(readFileSync(`${folder}/${name}`, "utf8")).toBe(css);
  });
  test.each(fonts)("$name.woff2", ({ name }) => {
    expect(existsSync(`${folder}/${name}.woff2`)).toBe(true);
  });
});

test.each([
  ["Font Awesome's names", "f0e3"],
  ["words with an old code, such as heart outline", "f08a"],
])("badges can have %s", (_, code) => {
  const solid = makeIcons().fonts.filter(({ font }) => font === "solid");
  expect(solid.filter(({ codes }) => codes.includes(code))).toHaveLength(1);
});

describe("findIcons", () => {
  test.each([
    ["icons", ["fa-solid fa-xmark"], { name: "fa-xmark", font: "solid" }],
    ["outlines", ["fa-regular fa-circle"], { name: "fa-circle", font: "regular" }],
    ["brands", ["fa-brands fa-github"], { name: "fa-github", font: "brands" }],
    ["names with a value", ["fa-solid fa-\0", "robot"], { name: "fa-robot", font: "solid" }],
  ])("finds %s", (_, strings, icon) => {
    expect(findIcons(strings)).toEqual([expect.objectContaining(icon)]);
  });
  test("leaves out what isn't an icon", () => {
    expect(findIcons(["button", "fa-solid fa-spin", "heart"])).toEqual([]);
  });
});
