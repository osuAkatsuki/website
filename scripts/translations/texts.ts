import { globSync, readFileSync } from "node:fs";
import ts from "typescript";
import { parseRichText } from "../../src/i18n/richText.ts";

/** An English text in the code, and the first file that shows it. */
export interface Text {
  text: string;
  file: string;
}

/** Attributes that people see or hear. */
const visible = new Set(["alt", "aria-label", "data-tooltip", "label", "placeholder", "title"]);

/** What's the same in every language, and characters such as &nbsp; */
const names = /Akatsuki|osu!|YouTube|Vanilla|Relax|Autopilot|\bSS\b|\bpp\b|&\w+;/g;

const hasWords = (text: string) => /\p{L}{2}/u.test(text.replace(names, ""));

/** Finds the texts in a file's code, and the places that the translations couldn't work with. */
export const findTexts = (file: string, code: string): { texts: string[]; problems: string[] } => {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  const texts: string[] = [];
  const problems: string[] = [];

  const report = (node: ts.Node, problem: string) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    problems.push(`${file}:${line + 1}: ${problem}`);
  };

  const add = (node: ts.Node, text: ts.Node | undefined, isRich: boolean) => {
    if (!text || !ts.isStringLiteral(text)) {
      report(node, "Write the text out in quotes, so that it can be found.");
      return;
    }
    texts.push(text.text);
    if (!isRich) {
      if (text.text.includes("</")) report(node, "Only <RichText> shows tags.");
      return;
    }
    try {
      parseRichText(text.text);
    } catch (error) {
      report(node, String(error));
    }
  };

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && /(^|\.)t$/.test(node.expression.getText())) {
      add(node, node.arguments[0], false);
    } else if (ts.isJsxText(node) && hasWords(node.text)) {
      report(node, `Put "${node.text.trim()}" into t("…"), so that it's translated.`);
    } else if (ts.isJsxAttribute(node)) {
      const value =
        node.initializer && ts.isJsxExpression(node.initializer)
          ? node.initializer.expression
          : node.initializer;
      const name = node.name.getText();
      if (name === "text" && node.parent.parent.tagName.getText() === "RichText") {
        add(node, value, true);
      } else if (visible.has(name) && value && ts.isStringLiteral(value) && hasWords(value.text)) {
        report(node, `Put "${value.text}" into t("…"), so that it's translated.`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { texts, problems };
};

/** Finds the texts of the whole website. */
export const findAllTexts = () => {
  const texts = new Map<string, Text>();
  const problems: string[] = [];
  for (const file of globSync("src/**/*.{ts,tsx}", { exclude: ["src/**/*.test.*"] }).sort()) {
    const found = findTexts(file, readFileSync(file, "utf8"));
    problems.push(...found.problems);
    for (const text of found.texts) if (!texts.has(text)) texts.set(text, { text, file });
  }
  return { texts: [...texts.values()], problems };
};
