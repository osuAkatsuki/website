// Finds styles and public files that nothing uses. Knip does the same for code.
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

/** Takes the place of a value in a template, such as `rank-${grade}`. */
export const value = "\0";

const isText = (node: ts.Node) =>
  (ts.isCallExpression(node.parent) && /(^|\.)t$/.test(node.parent.expression.getText())) ||
  (ts.isJsxAttribute(node.parent) && node.parent.name.getText() === "text");

/** Returns what's in quotes in a file's code, but not the texts that people read. */
export const findStrings = (file: string, code: string): string[] => {
  const strings: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isTypeNode(node)) return;
    if (ts.isStringLiteralLike(node) && !isText(node)) strings.push(node.text);
    if (ts.isTemplateExpression(node)) {
      strings.push([node.head.text, ...node.templateSpans.map(({ literal }) => literal.text)].join(value));
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true));
  return strings;
};

/** Returns a function that says whether a class, an id or a variable is in one of the strings, at least its beginning. */
const isNamedIn = (strings: readonly string[]) => {
  const words = strings.flatMap((text) => text.split(/[\s.,#"']+/));
  const names = new Set(words.map((word) => word.split(value)[0]));
  const beginnings = words.flatMap((word) => /^(.*-)\0/.exec(word)?.[1] ?? []);
  return (name: string) => names.has(name) || beginnings.some((beginning) => name.startsWith(beginning));
};

/** Returns the classes, ids and variables in a stylesheet that neither the strings nor any of the styles use. */
export const findUnusedStyles = (css: string, strings: readonly string[], allStyles = css): string[] => {
  const rules = css.replace(/\/\*.*?\*\//gs, "");
  const selectors = rules.match(/[^{};]+(?=\{)/g) ?? [];
  const names = new Set(selectors.flatMap((selector) => selector.match(/[.#][a-z][\w-]*/gi) ?? []));
  const phrases = new Set(selectors.flatMap((selector) => selector.match(/(?<=\[class\*=")[^"]+/g) ?? []));
  const variables = new Set(rules.match(/--[\w-]+(?=:)/g));
  const isNamed = isNamedIn(strings);
  return [
    ...[...names].filter((name) => !isNamed(name.slice(1))),
    ...[...phrases].filter((phrase) => !phrase.split(" ").every(isNamed)),
    ...[...variables].filter((name) => !isNamed(name) && !new RegExp(`var\\(${name}\\b`).test(allStyles)),
  ];
};

/** Returns the files that the strings don't name, with their address or only with what comes after the last slash. */
export const findUnusedFiles = (files: readonly string[], strings: readonly string[]): string[] => {
  const named = new Set(strings);
  const patterns = strings
    // Without the type of the file, it could be any.
    .filter((text) => text.startsWith("/") && /\0.*\.\w+$/.test(text))
    .map((text) => new RegExp(`^${text.replaceAll(".", "\\.").replaceAll(value, "[^/]+")}$`));
  return files.filter(
    (file) =>
      !named.has(`/${file}`) &&
      !named.has(path.basename(file)) &&
      !patterns.some((pattern) => pattern.test(`/${file}`)),
  );
};

const read = (file: string) => readFileSync(file, "utf8");

export const readStrings = (): string[] =>
  globSync("src/**/*.{ts,tsx}", { exclude: ["src/**/*.test.*", "src/routeTree.gen.ts"] }).flatMap((file) =>
    findStrings(file, read(file)),
  );

/** Returns all styles, except those for icons that only players use. */
export const readStyles = () =>
  globSync("src/**/*.css", { exclude: ["src/styles/icons/{every,words,effects}.css"] }).map((file) => ({
    file,
    css: read(file),
  }));

/** Returns the addresses that styles and documents have. */
export const readAddresses = (): string[] =>
  globSync(["src/**/*.css", "docs/**/*.md"]).flatMap((file) => read(file).match(/\/static\/[\w./-]+/g) ?? []);
