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
    expect(existsSync(`${folder}/fonts/${name}.woff2`)).toBe(true);
  });
});

describe("findIcons", () => {
  test.each([
    ["Font Awesome's names", ["fa-solid fa-xmark"], [".fa-xmark", "solid"]],
    ["brands", ["fa-brands fa-github"], [".fa-github", "brands"]],
    ["outlines", ["far fa-circle"], [".fa-circle", "regular"]],
    ["Semantic UI's words", ["blue hand spock icon"], ["i.icon.hand.spock", "solid"]],
    ["names with a value", ["fa-solid fa-\0", "robot"], [".fa-robot", "solid"]],
  ])("finds %s", (_, strings, [selector, font]) => {
    expect(findIcons(strings)).toEqual([expect.objectContaining({ selector, font })]);
  });
  test("leaves out what isn't an icon", () => {
    expect(findIcons(["ui left labeled icon button", "icon item", "fa-solid", "heart"])).toEqual([]);
  });
});
