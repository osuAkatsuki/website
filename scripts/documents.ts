// Turns the Markdown in docs/ into modules when the website is built. Browsers load no parser that way, and only the
// documents that they show.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { Marked, type Tokens } from "marked";
import type { Plugin } from "vite";
import { defaultLanguage, type LanguageCode, languages } from "../src/domain/languages.ts";

const folder = path.resolve("docs");

/** All documents, in the order that the website lists them: first what players need first. */
const order = [
  "connection_guide.md",
  "patcher_troubleshooting.md",
  "faq.md",
  "tos.md",
  "tablet_filters.md",
  "restrictions_appeals.md",
  "nomination_criteria.md",
  "aika.md",
  "privacy.md",
];

/** Returns the names of all documents in the order above, which has to have each of them. */
const listDocuments = () => {
  const names = readdirSync(path.join(folder, defaultLanguage));
  const wrong = [
    ...names.filter((name) => !order.includes(name)),
    ...order.filter((name) => !names.includes(name)),
  ];
  if (wrong.length > 0)
    throw new Error(`The order and docs/${defaultLanguage} differ in ${wrong.join(", ")}`);
  return order;
};

/** Makes "quotes" that are typed straight “curly”. */
const curlQuotes = (text: string) =>
  text
    .replace(/(^|[\s([{–—-])"/g, "$1“")
    .replaceAll('"', "”")
    .replace(/(^|[\s([{–—“-])'/g, "$1‘")
    .replaceAll("'", "’");

const safeAddress = /^(https:|mailto:|\/(?!\/)|#)/;

const markdown = new Marked({
  tokenizer: {
    // Markdown wants spaces or punctuation around **bold** text. Chinese and Japanese have neither.
    emStrong(source) {
      const [raw, text] = /^\*\*(?=[^\s*])(.*?[^\s*])\*\*(?!\*)/.exec(source) ?? [];
      if (raw === undefined || text === undefined) return false;
      return { type: "strong", raw, text, tokens: this.lexer.inlineTokens(text) };
    },
  },
  walkTokens(token) {
    if (token.type === "text" && !token.tokens) token.text = curlQuotes((token as Tokens.Text).text);
    if (token.type === "html") throw new Error(`Documents can't have HTML: ${token.raw}`);
    if (token.type === "link" && !safeAddress.test((token as Tokens.Link).href)) {
      throw new Error(`This link isn't allowed: ${token.raw}`);
    }
  },
});

/** Splits a document into its header, with a line such as "title: FAQ" for each field, and its text. */
const split = (document: string) => {
  const [, header, text] = /^---\n(.*?)\n---\n(.*)$/s.exec(document) ?? [];
  if (header === undefined || text === undefined) throw new Error(`This has no header: ${document}`);
  return { header, text };
};

const field = (document: string, name: string) =>
  new RegExp(`^${name}: *(.+)$`, "m").exec(split(document).header)?.[1];

export const readText = (document: string) => split(document).text;

export const readTitle = (document: string) => {
  const value = field(document, "title");
  if (value === undefined) throw new Error(`This has no title: ${document}`);
  return value.startsWith('"') ? String(JSON.parse(value)) : value;
};

/** Returns what translations call the version of the English document that they belong to. */
export const versionOf = (english: string) => createHash("md5").update(english).digest("hex");

/** Returns if the English document has changed since it was translated. */
export const isOutdated = (translation: string, english: string) =>
  field(translation, "reference_version") !== versionOf(english);

export const toHtml = (document: string) => markdown.parse(readText(document), { async: false });

/** Writes the code of a DocumentFile, which src/i18n/documents.ts describes. */
const describe = (language: LanguageCode, name: string) => {
  const file = path.join(folder, defaultLanguage, name);
  const english = readFileSync(file, "utf8");
  const translatedFile = path.join(folder, language, name);
  const translation = existsSync(translatedFile) ? readFileSync(translatedFile, "utf8") : undefined;
  const facts = {
    slug: path.basename(name, ".md"),
    title: readTitle(translation ?? english),
    language: translation === undefined ? defaultLanguage : language,
    outdated: translation !== undefined && language !== defaultLanguage && isOutdated(translation, english),
    oldId: field(english, "old_id"),
  };
  const load = `() => import(${JSON.stringify(translation === undefined ? file : translatedFile)})`;
  return `{ ...${JSON.stringify(facts)}, load: ${load} }`;
};

const moduleName = "virtual:documents";

/** Provides "virtual:documents", and what it imports: a list for each language, and a module for each document. */
export const documents = (): Plugin => ({
  name: "documents",
  resolveId: (id) => (id.startsWith(moduleName) ? `\0${id}` : undefined),
  load(id) {
    if (!id.startsWith(`\0${moduleName}`)) return undefined;
    const language = languages.find(({ code }) => id.endsWith(`/${code}`))?.code;
    if (!language) {
      const lists = languages.map(({ code }) => `"${code}": () => import("${moduleName}/${code}")`);
      return `export const documentLists = { ${lists.join(", ")} };`;
    }
    return `export const documents = [${listDocuments()
      .map((name) => describe(language, name))
      .join(", ")}];`;
  },
  transform: {
    filter: { id: /\/docs\/[^/]+\/[^/]+\.md$/ },
    handler: (document) => ({
      code: `export const html = ${JSON.stringify(toHtml(document))};`,
      map: null,
      moduleType: "js",
    }),
  },
});
