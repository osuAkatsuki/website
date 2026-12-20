// Brings docs/ and src/i18n up to date. First it has Claude translate the documents that are new or whose English version
// has changed. Then it brings src/i18n up to date with the website's texts: removes the translations that nothing uses anymore, and has
// Claude translate the texts that have none. Translations that are there stay as they are, so they can be corrected
// by hand. It lists the new ones that are the same as in English, as those are either names or mistakes.
import { z } from "zod/mini";
import type { Language } from "../../src/domain/languages.ts";
import { translate } from "./claude.ts";
import { findOutdatedDocuments, translateDocument } from "./documents.ts";
import { type Kind, readTranslations, translatedLanguages, writeTranslations } from "./files.ts";
import { findAllTexts, type Text } from "./texts.ts";

const textsPerBatch = 100;
const atOnce = 8;

/** Anybody's medals, with all that they don't have. */
const medalsUrl = "https://akatsuki.gg/api/v1/users/achievements?id=999&all";

const medalsAnswer = z.object({
  achievements: z.array(z.object({ name: z.string(), description: z.string() })).check(z.minLength(1)),
});

const fetchMedalTexts = async (): Promise<Text[]> => {
  const response = await fetch(medalsUrl, { signal: AbortSignal.timeout(20_000) });
  const { achievements } = medalsAnswer.parse(await response.json());
  return achievements.flatMap(({ name, description }) => [
    { text: name, file: "the name of a medal" },
    { text: description, file: "the description of the medal above" },
  ]);
};

const update = async (kind: Kind, language: Language, texts: readonly Text[]) => {
  const existing = readTranslations(kind, language.code);
  const used = new Set(texts.map(({ text }) => text));
  const translations = Object.fromEntries(Object.entries(existing).filter(([text]) => used.has(text)));
  const removed = Object.fromEntries(Object.entries(existing).filter(([text]) => !used.has(text)));
  const missing = texts.filter(({ text }) => translations[text] === undefined);

  for (let start = 0; start < missing.length; start += textsPerBatch) {
    const batch = missing.slice(start, start + textsPerBatch);
    const added = await translate({ language, texts: batch, existing: translations, removed });
    Object.assign(translations, added);
    // The removed ones stay until all texts are translated, for the next run if this one fails.
    writeTranslations(kind, language.code, { ...removed, ...translations });
    console.log(`${language.code}: translated ${start + batch.length} of ${missing.length} ${kind}`);
    for (const [text, translation] of Object.entries(added)) {
      if (text === translation) console.log(`${language.code}: "${text}" is the same as in English`);
    }
  }
  writeTranslations(kind, language.code, translations);
};

const { texts, problems } = findAllTexts();
if (problems.length > 0) throw new Error(problems.join("\n"));
const medals = await fetchMedalTexts();

/** Does something for all items, a few at once. If it fails for one, the others still get their turn. */
const forEach = async <T>(
  items: readonly T[],
  nameOf: (item: T) => string,
  act: (item: T) => Promise<void>,
) => {
  const waiting = items.values();
  const worker = async () => {
    for (const item of waiting) {
      try {
        await act(item);
        console.log(`${nameOf(item)}: done`);
      } catch (error) {
        console.error(`${nameOf(item)}: ${String(error)}`);
        process.exitCode = 1;
      }
    }
  };
  await Promise.all(Array.from({ length: atOnce }, worker));
};

await forEach(
  findOutdatedDocuments(),
  ({ language, name }) => `docs/${language.code}/${name}`,
  translateDocument,
);
await forEach(
  translatedLanguages,
  ({ code }) => code,
  async (language) => {
    await update("translations", language, texts);
    await update("medals", language, medals);
  },
);
