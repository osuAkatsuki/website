// Finds out which icons our code uses, and describes the fonts for them and for those that only players use.
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findStrings, value } from "../unused.ts";

export const fontAwesome = path.dirname(
  fileURLToPath(import.meta.resolve("@fortawesome/fontawesome-free/package.json")),
);
export const folder = "src/styles/icons";

const read = (file: string) => readFileSync(file, "utf8");

/** In hexadecimal, as CSS has it. */
type Code = string;

type Font = "solid" | "regular" | "brands";

/** Finds rules such as .fa-star:before { content: "\f005" }, and returns the code for each class. */
const readCodes = (file: string) =>
  new Map<string, Code>(
    [...read(`${fontAwesome}/css/${file}.css`).matchAll(/([^{}/]+)\{\s*content:\s*"\\([0-9a-f]+)"/g)].flatMap(
      ([, selectors = "", code = ""]) =>
        Array.from(selectors.matchAll(/\.(fa-[a-z0-9-]+)/g), ([, name = ""]) => [name, code] as const),
    ),
  );

const brandNames = readCodes("brands");
const names = new Map([...readCodes("fontawesome"), ...brandNames]);

interface Icon {
  name: string;
  code: Code;
  font: Font;
}

/** Returns the icons that a file's strings name. If a part of a name is a value, it can be any string of the file. */
export const findIcons = (strings: readonly string[]): Icon[] => {
  const fixed = strings.filter((text) => !text.includes(value));
  return strings
    .flatMap((text) => (text.includes(value) ? fixed.map((other) => text.replaceAll(value, other)) : text))
    .map((text) => text.split(/\s+/))
    .flatMap((classes) =>
      classes.flatMap((name) => {
        const code = names.get(name);
        if (!code) return [];
        const font = classes.includes("fa-regular") ? "regular" : brandNames.has(name) ? "brands" : "solid";
        return { name, code, font };
      }),
    );
};

const findUsedIcons = () =>
  globSync("src/**/*.{ts,tsx}", { exclude: ["src/**/*.test.*", "src/routeTree.gen.ts"] }).flatMap((file) =>
    findIcons(findStrings(file, read(file))),
  );

/** Has the words for icons that players know, some of which stand for codes that Font Awesome doesn't name anymore. */
const playerIcons = "src/styles/player-icons.css";

const codesIn = (css: string): Code[] =>
  Array.from(css.matchAll(/content: "\\([0-9a-f]+)"/g), ([, code = ""]) => code);

/** Finds the icons that our styles draw themselves, such as the tick of a checkbox. */
const findCodesInStyles = () =>
  globSync("src/**/*.css", { exclude: [`${folder}/**`, playerIcons] }).flatMap((file) => codesIn(read(file)));

/** A file with some of the letters of one of Font Awesome's fonts. */
interface FontFile {
  /** Its name, without its type. */
  name: string;
  font: Font;
  codes: readonly Code[];
}

const families = {
  solid: { family: "Font Awesome 6 Free", weight: 900 },
  regular: { family: "Font Awesome 6 Free", weight: 400 },
  brands: { family: "Font Awesome 6 Brands", weight: 400 },
} as const satisfies Record<Font, unknown>;

export const sources: Record<Font, string> = {
  solid: "fa-solid-900",
  regular: "fa-regular-400",
  brands: "fa-brands-400",
};

/** Browsers take the height of a line from the first font that has it. None of these fonts does, but saying so is enough. */
const space: Code = "20";

const unique = (texts: readonly string[]) => [...new Set(texts)].sort();

const header = `/*!
 * Font Awesome Free 6.1.1 by @fontawesome, https://fontawesome.com. The fonts only have some of its icons.
 * License: https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
 */
/* Made by \`pnpm icons\`, so don't change it by hand. */
`;

/** Browsers only load a font if the page has one of its letters. */
const describeFont = ({ name, font, codes }: FontFile) => `@font-face {
  font-family: "${families[font].family}";
  font-weight: ${families[font].weight};
  font-display: block;
  src: url("./${name}.woff2") format("woff2");
  unicode-range: ${codes.map((code) => `U+${code}`).join(", ")};
}`;

/** Names of the same icon have one rule. */
const describeIcons = (icons: readonly Icon[]) =>
  unique(icons.map(({ code }) => code)).map((code) => {
    const selectors = unique(
      icons.filter((icon) => icon.code === code).map(({ name }) => `.${name}::before`),
    );
    return `${selectors.join(",\n")} {\n  content: "\\${code}";\n}`;
  });

const describeFile = (parts: readonly string[]) => `${header}${parts.join("\n\n")}\n`;

const lettersPerFile = 100;

/** Returns the fonts, and the styles by the names of their files. */
export const makeIcons = (): { fonts: FontFile[]; styles: Record<string, string> } => {
  const used = findUsedIcons();
  const usedCodes = (font: Font) => used.filter((icon) => icon.font === font).map(({ code }) => code);
  const solid = unique([...usedCodes("solid"), ...findCodesInStyles()]);
  const all: FontFile[] = [
    { name: "solid", font: "solid", codes: solid },
    { name: "regular", font: "regular", codes: unique(usedCodes("regular")) },
    { name: "brands", font: "brands", codes: unique(usedCodes("brands")) },
  ];
  const ours = all
    .filter(({ codes }) => codes.length > 0)
    .map((file) => ({ ...file, codes: [space, ...file.codes] }));

  const brands = new Set(brandNames.values());
  const nameable = [...names.values(), ...codesIn(read(playerIcons))].filter((code) => !brands.has(code));
  const others = unique(nameable.filter((code) => !solid.includes(code)));
  const otherFonts = Array.from(
    { length: Math.ceil(others.length / lettersPerFile) },
    (_, index): FontFile => ({
      name: `solid-${index + 1}`,
      font: "solid",
      codes: others.slice(index * lettersPerFile, (index + 1) * lettersPerFile),
    }),
  );

  return {
    fonts: [...ours, ...otherFonts],
    styles: {
      "used.css": describeFile([...ours.map(describeFont), ...describeIcons(used)]),
      "others.css": describeFile(otherFonts.map(describeFont)),
    },
  };
};
