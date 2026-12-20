import { describe, expect, test } from "vitest";
import { findDocumentMistakes, findOutdatedDocuments } from "./documents.ts";
import { findMistake, readTranslations, translatedLanguages } from "./files.ts";
import { findAllTexts, findTexts } from "./texts.ts";

const { texts, problems } = findAllTexts();
const codes = translatedLanguages.map(({ code }) => code);

test("every text in the code can be translated", () => {
  expect(problems).toEqual([]);
});

// If one of these fails, run: pnpm translations
describe.each(codes)("%s", (language) => {
  const translations = readTranslations("translations", language);
  const medals = readTranslations("medals", language);

  test("has every text", () => {
    expect(texts.filter(({ text }) => translations[text] === undefined)).toEqual([]);
  });
  test("has the same medals as the other languages", () => {
    expect(Object.keys(medals)).toEqual(Object.keys(readTranslations("medals", codes[0] ?? "")));
  });
  test("has the values and tags of the English texts", () => {
    const used = texts.map(({ text }) => [text, translations[text] ?? ""] as const);
    const mistakes = [...used, ...Object.entries(medals)]
      .map(([english, translation]) => ({ english, mistake: findMistake(english, translation) }))
      .filter(({ mistake }) => mistake);
    expect(mistakes).toEqual([]);
  });
  test("has no texts that aren't used", () => {
    const used = new Set(texts.map(({ text }) => text));
    expect(Object.keys(translations).filter((text) => !used.has(text))).toEqual([]);
  });
});

test("every document has an up-to-date translation in every language", () => {
  expect(findOutdatedDocuments().map(({ language, name }) => `${language.code}/${name}`)).toEqual([]);
});

describe("findDocumentMistakes", () => {
  const english = "# Rules\n\n- Wait 30 days, then [ask](/doc/appeals) with `!report`.\n";

  test("accepts another order and other words", () => {
    const german = "# Regeln\n\n- Nutze `!report` und [frag](/doc/appeals), aber erst nach 30 Tagen.\n";
    expect(findDocumentMistakes(english, german)).toEqual([]);
  });
  test.each([
    ["another address", english.replace("/doc/appeals", "/doc/regeln"), "addresses of links"],
    ["translated code", english.replace("!report", "!melden"), "code"],
    ["a missing heading", english.replace("# ", ""), "headings"],
    ["another number", english.replace("30", "20"), "numbers are missing: 30"],
  ])("finds %s", (_, translation, mistake) => {
    expect(findDocumentMistakes(english, translation).join()).toContain(mistake);
  });
});

describe("findTexts", () => {
  test.each([
    [`t("Hi")`, "Hi"],
    [`i18n.t("{{ n }} maps", { n })`, "{{ n }} maps"],
    [`<RichText text="<b>Hi</b>" />`, "<b>Hi</b>"],
    [`<RichText text={'Hi "you"'} />`, 'Hi "you"'],
  ])("finds the text in %s", (code, text) => {
    expect(findTexts("x.tsx", code)).toEqual({ texts: [text], problems: [] });
  });
  test.each([
    "t(message)",
    "t(`Hi ${name}`)",
    `t("Hi " + name)`,
    `t("<b>Hi</b>")`,
    "<RichText text={message} />",
    `<RichText text="<p>Hi</p>" />`,
    "<p>Hi there</p>",
    `<img alt="A cat" />`,
  ])("refuses %s", (code) => {
    expect(findTexts("x.tsx", code).problems).toHaveLength(1);
  });
  test.each(["<p>osu!</p>", `<p className="big">{t("Hi")}</p>`, "<p>{name}: 5</p>"])("accepts %s", (code) => {
    expect(findTexts("x.tsx", code).problems).toEqual([]);
  });
});

describe("findMistake", () => {
  test.each([
    ["{{ a }} before {{ b }}", "{{ b }} nach {{ a }}"],
    ["<b>Hi</b>", "<b>Hallo</b>"],
  ])("accepts %s as %s", (english, translation) => {
    expect(findMistake(english, translation)).toBeUndefined();
  });
  test.each([
    ["Hi", " "],
    ["{{ months }} months", "{{ Monate }} Monate"],
    ["{{ a }}", "{{ a }} {{ a }}"],
    ["<b>Hi</b>", "Hallo"],
    ["<b>Hi</b>", "</b>Hallo<b>"],
    ["<a href='/doc'>Docs</a>", "<a href='/dok'>Doku</a>"],
  ])("refuses %s as %s", (english, translation) => {
    expect(findMistake(english, translation)).toBeDefined();
  });
});
