/** Finds {{ name }}, where a text has a value. */
const placeholder = /\{\{ (\w+) \}\}/g;

export type Values = Readonly<Record<string, string | number>>;

/** A language's texts by the English ones. Those that are missing are shown in English. */
export type Texts = Readonly<Partial<Record<string, string>>>;

export const translate = (texts: Texts, english: string, values: Values = {}): string =>
  (texts[english] ?? english).replace(placeholder, (match, name: string) => String(values[name] ?? match));
