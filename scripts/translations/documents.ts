import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod/mini";
import { defaultLanguage, type Language } from "../../src/domain/languages.ts";
import { isOutdated, readText, readTitle, versionOf } from "../documents.ts";
import { ask, attempts } from "./claude.ts";
import { translatedLanguages } from "./files.ts";

const instructions = `You translate the documents of Akatsuki, a private server for the rhythm game osu!, for players who speak the language you are given.

- Write what a fluent writer would write: natural and easy to understand, with the informal form of address if the language has one. Never translate word by word.
- Some documents are rules and policies. Keep their meaning exact, and neither add nor leave out anything.
- Name things of the game the way the official osu! website does in that language, and things of Windows, macOS and Discord the way they do in that language. If people need to find something that is only there in English, such as an option of the patcher, give the English name too.
- Keep names: Akatsuki, osu!, Bancho, Aika, Relax, Autopilot.
- Keep the Markdown as it is: the same headings, lists, lines and emphasis in the same places, and every link's address, every \`code\` and every <placeholder> unchanged. Keep numbers as digits, and years in the Gregorian calendar.
- *Emphasis* only works next to a space or punctuation, so leave it out inside Chinese or Japanese sentences.
- If you get an older translation, it belongs to an older version of the English document. Keep its wording where it still fits, and bring the rest up to date.`;

const answer = z.object({ title: z.string(), text: z.string() });

interface Outdated {
  language: Language;
  /** The name of the file. */
  name: string;
}

const fileOf = (language: string, name: string) => path.join("docs", language, name);

/** Returns the translations of documents that are missing, or that belong to an older English version. */
export const findOutdatedDocuments = (): Outdated[] =>
  readdirSync(path.join("docs", defaultLanguage)).flatMap((name) => {
    const english = readFileSync(fileOf(defaultLanguage, name), "utf8");
    return translatedLanguages
      .filter(({ code }) => {
        const file = fileOf(code, name);
        return !existsSync(file) || isOutdated(readFileSync(file, "utf8"), english);
      })
      .map((language) => ({ language, name }));
  });

const sharedParts = [
  ["addresses of links", /\]\(([^)]*)\)/g],
  ["code", /`[^`]+`/g],
  ["placeholders", /<[^>]*>/g],
  ["headings", /^#+ /gm],
  ["list items", /^\s*[-*] /gm],
  ["lines between sections", /^-{3,}$/gm],
] as const;

/** Returns what a translation should have in common with the English text, but doesn't. */
export const findDocumentMistakes = (english: string, translation: string): string[] => {
  const different = sharedParts.flatMap(([name, pattern]) => {
    const [expected, actual] = [english, translation].map((text) => (text.match(pattern) ?? []).sort());
    return String(expected) === String(actual)
      ? []
      : [`the ${name} should be ${JSON.stringify(expected)}, but are ${JSON.stringify(actual)}`];
  });
  const numbers = new Set(translation.match(/\d+/g));
  const missing = (english.match(/\d+/g) ?? []).filter((number) => !numbers.has(number));
  return missing.length === 0
    ? different
    : [...different, `these numbers are missing: ${missing.join(", ")}`];
};

/** Has Claude translate a document. Corrections of the older translation stay, because Claude works from it. */
export const translateDocument = async ({ language, name }: Outdated): Promise<void> => {
  const english = readFileSync(fileOf(defaultLanguage, name), "utf8");
  const file = fileOf(language.code, name);
  const older = existsSync(file) ? readFileSync(file, "utf8") : undefined;
  let lastAttempt: { text: string; mistakes: string[] } | undefined;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const { title, text } = await ask(instructions, answer, {
      language: `${language.name} (${language.code})`,
      title: readTitle(english),
      text: readText(english),
      older_translation: older && { title: readTitle(older), text: readText(older) },
      your_last_attempt: lastAttempt,
    });
    const mistakes = findDocumentMistakes(readText(english), text);
    if (mistakes.length === 0) {
      const header = `title: ${JSON.stringify(title)}\nreference_version: ${versionOf(english)}`;
      writeFileSync(file, `---\n${header}\n---\n\n${text.trim()}\n`);
      return;
    }
    lastAttempt = { text, mistakes };
  }
  throw new Error(`no usable translation after ${attempts} attempts:\n${lastAttempt?.mistakes.join("\n")}`);
};
