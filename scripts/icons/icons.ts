// Finds out which icons our code uses, and describes the fonts and styles for them and for those that only players use.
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

/** Finds rules such as .fa-star::before { content: "\f005" }, and returns the code for each selector. */
const readCodes = (css: string) =>
  new Map<string, Code>(
    [...css.matchAll(/([^{}/]+)\{\s*content:\s*"\\([0-9a-f]+)"/g)].flatMap(([, selectors = "", code = ""]) =>
      selectors.split(",").map((selector) => [selector.trim().replace(/:+before$/, ""), code] as const),
    ),
  );

/** Font Awesome's classes, also the old ones that it still knows, such as ".fa-times". */
const names = new Map(
  ["fontawesome", "brands"].flatMap((file) => [...readCodes(read(`${fontAwesome}/css/${file}.css`))]),
);

/** Semantic UI's words, such as "i.icon.hand.spock". All of them are in the solid font. */
const words = readCodes(read(`${folder}/words.css`));

const codesIn = (font: Font) =>
  new Set(
    globSync(`${fontAwesome}/svgs/${font}/*.svg`).flatMap(
      (file) => names.get(`.fa-${path.basename(file, ".svg")}`) ?? [],
    ),
  );

const brands = codesIn("brands");

interface Icon {
  /** What its rule is for. */
  selector: string;
  code: Code;
  font: Font;
}

/** Returns the icons that a file's strings name. If a part of a name is a value, it can be any string of the file. */
export const findIcons = (strings: readonly string[]): Icon[] => {
  const fixed = strings.filter((text) => !text.includes(value));
  const elements = strings
    .flatMap((text) => (text.includes(value) ? fixed.map((other) => text.replaceAll(value, other)) : text))
    .map((classes) => classes.split(/\s+/))
    // Those are other things, such as a button with an icon.
    .filter((classes) => !classes.includes("ui"));
  return elements.flatMap((classes) => [
    ...classes.flatMap((name): Icon[] => {
      const code = names.get(`.${name}`);
      if (!code) return [];
      const font = classes.includes("far") ? "regular" : brands.has(code) ? "brands" : "solid";
      return [{ selector: `.${name}`, code, font }];
    }),
    ...[...words]
      .filter(([selector]) =>
        selector
          .split(".")
          .slice(1)
          .every((word) => classes.includes(word)),
      )
      .map(([selector, code]): Icon => ({ selector, code, font: "solid" })),
  ]);
};

const findUsedIcons = () =>
  globSync("src/**/*.{ts,tsx}", { exclude: ["src/**/*.test.*", "src/routeTree.gen.ts"] })
    .sort()
    .flatMap((file) => findIcons(findStrings(file, read(file))));

/** A file with some of the letters of one of Font Awesome's fonts. */
interface FontFile {
  /** Its name, without its type. */
  name: string;
  /** The file in the package that it's made from. */
  source: string;
  family: "Icons" | "Brand icons";
  weight: 400 | 900;
  codes: readonly Code[];
}

const sources = {
  solid: { source: "fa-solid-900", family: "Icons", weight: 900 },
  regular: { source: "fa-regular-400", family: "Icons", weight: 400 },
  brands: { source: "fa-brands-400", family: "Brand icons", weight: 400 },
} as const satisfies Record<Font, Omit<FontFile, "name" | "codes">>;

/** Browsers take the height of a line from the first font that has it. None of these fonts does, but that's enough. */
const space: Code = "20";

const unique = (codes: readonly Code[]) => [...new Set(codes)].sort();

const header = `/*!
 * Font Awesome Free 6.1.1 by @fontawesome, https://fontawesome.com. The fonts only have some of its icons.
 * License: https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
 */
/* Made by \`pnpm icons\`, so don't change it by hand. */
`;

/** Browsers only load a font if the page has one of its letters. */
const describeFont = ({ name, family, weight, codes }: FontFile) => `@font-face {
  font-family: "${family}";
  font-weight: ${weight};
  font-display: block;
  src: url("./fonts/${name}.woff2") format("woff2");
  unicode-range: ${codes.map((code) => `U+${code}`).join(", ")};
}`;

/** Icons that are the same have one rule. */
const describeIcons = (icons: readonly Pick<Icon, "selector" | "code">[]) =>
  unique(icons.map(({ code }) => code)).map((code) => {
    const selectors = new Set(icons.filter((icon) => icon.code === code).map(({ selector }) => selector));
    return `${[...selectors].map((selector) => `${selector}::before`).join(",\n")} {\n  content: "\\${code}";\n}`;
  });

const describeFile = (parts: readonly string[]) => `${header}${parts.join("\n\n")}\n`;

const lettersPerFile = 100;

/** Returns the fonts, and the styles by the names of their files. */
export const makeIcons = (): { fonts: FontFile[]; styles: Record<string, string> } => {
  const used = findUsedIcons();
  const usedFonts = (["solid", "regular", "brands"] as const).map((font) => ({
    name: font,
    ...sources[font],
    codes: [space, ...unique(used.filter((icon) => icon.font === font).map(({ code }) => code))],
  }));

  const solid = codesIn("solid");
  const usedCodes = new Set(used.filter(({ font }) => font === "solid").map(({ code }) => code));
  const others = unique([...solid].filter((code) => !usedCodes.has(code)));
  const otherFonts = Array.from({ length: Math.ceil(others.length / lettersPerFile) }, (_, index) => ({
    name: `solid-${index + 1}`,
    ...sources.solid,
    codes: others.slice(index * lettersPerFile, (index + 1) * lettersPerFile),
  }));
  const usedSelectors = new Set(used.map(({ selector }) => selector));
  const otherIcons = [...names]
    .filter(([selector, code]) => solid.has(code) && !usedSelectors.has(selector))
    .map(([selector, code]) => ({ selector, code }));

  return {
    fonts: [...usedFonts, ...otherFonts],
    styles: {
      "used.css": describeFile([...usedFonts.map(describeFont), ...describeIcons(used)]),
      "every.css": describeFile([
        `@import "./words.css";\n@import "./effects.css";`,
        ...otherFonts.map(describeFont),
        ...describeIcons(otherIcons),
      ]),
    },
  };
};
