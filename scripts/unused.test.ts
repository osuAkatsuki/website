import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { describe, expect, test } from "vitest";
import {
  findStrings,
  findUnusedFiles,
  findUnusedStyles,
  readAddresses,
  readStrings,
  readStyles,
} from "./unused.ts";

/** Classes that the code doesn't have, and where they come from. */
const otherClasses = [
  { name: /^\.(bbcode-|compact-container$)/, reason: "the API makes this HTML of players' BBCode" },
];

/** Public files that the code doesn't have, and who uses them. */
const otherFiles = [
  { name: /^static\/images\/logos\//, reason: "other services" },
  { name: /^static\/images\/tourney_badges\//, reason: "profiles, whose badges come from the database" },
  {
    name: /^static\/images\/seasonal\//,
    reason: "the game's main menu, whose backgrounds come from the database",
  },
];

const without = (names: readonly string[], exceptions: readonly { name: RegExp }[]) =>
  names.filter((found) => !exceptions.some(({ name }) => name.test(found)));

const strings = readStrings();

describe("styles", () => {
  const { ours, semantic } = readStyles();
  const all = [...ours.map(({ css }) => css), semantic].join("\n");

  test.each(ours)("everything in $file is used", ({ css }) => {
    expect(without(findUnusedStyles(css, strings, all), otherClasses)).toEqual([]);
  });
});

describe("public files", () => {
  const files = globSync("public/**/*.*").map((file) => file.replaceAll("\\", "/").slice("public/".length));

  test("all are used", () => {
    expect(without(findUnusedFiles(files, [...strings, ...readAddresses()]), otherFiles)).toEqual([]);
  });
  test.each(otherFiles)("there are files for $reason", ({ name }) => {
    expect(files.some((file) => name.test(file))).toBe(true);
  });
});

describe("photos of headings", () => {
  // Each has a big and a small file.
  const names = [
    ...new Set(
      globSync("src/components/headings/*.avif").map((file) =>
        basename(file, ".avif").replace(/-small$/, ""),
      ),
    ),
  ];
  const pages = globSync("src/**/*.tsx")
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");

  test.each(names)("%s is used", (name) => {
    // As a prop, or in the props of a heading.
    expect(pages).toMatch(new RegExp(`picture(: |=)"${name}"`));
  });
});

test("findStrings leaves out types, and texts that people read", () => {
  const code = `
    type Tab = "a";
    const one = <div className="b c">{t("d")}<RichText text="e" /></div>;
    const two = \`f-\${grade} g\`;
  `;
  expect(findStrings("x.tsx", code)).toEqual(["b c", "f-\0 g"]);
});

describe("findUnusedStyles", () => {
  test.each([
    [".card > .title:hover { color: red }", [".title"]],
    ["@media (width < 9px) { .old { top: 1.5px } }", [".old"]],
    [".card { .nested {} }", [".nested"]],
    ["/* .old */ #main .rank-A, .rank-B {}", []],
    [":root { --used: 1; --old: 2 } .card { top: var(--used) }", ["--old"]],
  ])("%s", (css, unused) => {
    expect(findUnusedStyles(css, ["card big", "main", "rank-\0"])).toEqual(unused);
  });
});

test("findUnusedFiles knows addresses, names and templates", () => {
  const files = ["a/1.png", "a/2.png", "b/dev.jpg", "c/de.svg", "c/fr.txt", "c/old/x.svg"];
  expect(findUnusedFiles(files, ["/a/1.png", "dev.jpg", "/c/\0.svg", "/a/\0"])).toEqual([
    "a/2.png",
    "c/fr.txt",
    "c/old/x.svg",
  ]);
});
