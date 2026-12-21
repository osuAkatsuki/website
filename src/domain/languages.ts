export const languages = [
  // In the order in which people choose from them: by how many active players come from countries that
  // speak them. The country is the one whose flag stands for the language. A font is for letters that
  // Rubik, the website's font, doesn't have.
  { code: "en", name: "English", country: "GB" },
  { code: "ru", name: "Русский", country: "RU" },
  { code: "pl", name: "Polski", country: "PL" },
  { code: "de", name: "Deutsch", country: "DE" },
  { code: "es", name: "Español", country: "ES" },
  { code: "pt", name: "Português (Brasil)", country: "BR" },
  { code: "fr", name: "Français", country: "FR" },
  { code: "vi", name: "Tiếng Việt", country: "VN", font: "Be Vietnam Pro" },
  { code: "ja", name: "日本語", country: "JP", font: "Noto Sans JP" },
  { code: "uk", name: "Українська", country: "UA" },
  { code: "id", name: "Bahasa Indonesia", country: "ID" },
  { code: "zh-TW", name: "繁體中文", country: "TW", font: "Noto Sans TC" },
  { code: "zh", name: "简体中文", country: "CN", font: "Noto Sans SC" },
  { code: "nl", name: "Nederlands", country: "NL" },
  { code: "ms", name: "Bahasa Melayu", country: "MY" },
  { code: "th", name: "ไทย", country: "TH", font: "Noto Sans Thai" },
  { code: "tr", name: "Türkçe", country: "TR" },
  { code: "fi", name: "Suomi", country: "FI" },
  { code: "it", name: "Italiano", country: "IT" },
  { code: "hu", name: "Magyar", country: "HU" },
  { code: "ro", name: "Română", country: "RO" },
  { code: "ko", name: "한국어", country: "KR", font: "Noto Sans KR" },
  { code: "sv", name: "Svenska", country: "SE" },
] as const satisfies readonly Language[];

export interface Language {
  code: string;
  name: string;
  country: string;
  font?: string;
}

export type LanguageCode = (typeof languages)[number]["code"];

/** The language that all texts are written in. */
export const defaultLanguage: LanguageCode = "en";

export const isLanguageCode = (code: unknown): code is LanguageCode =>
  languages.some((language) => language.code === code);

/**
 * Returns the address of a page in a language, which shows it in that language whatever the visitor chose, such as
 * "/u/1000?lang=de". English has the address without a language, which is what search engines get there.
 */
export const addressIn = (path: string, language: LanguageCode): string => {
  if (language === defaultLanguage) return path;
  return `${path}${path.includes("?") ? "&" : "?"}lang=${language}`;
};

export const languageByCode = (code: LanguageCode): Language =>
  languages.find((language) => language.code === code) ?? languages[0];

/** Norwegians and Danes, for example, get English. People whose Chinese is written traditionally get that. */
const closest = (tag: string): LanguageCode | undefined => {
  if (/^zh\b.*\b(hant|tw|hk|mo)\b/i.test(tag)) return "zh-TW";
  return languages.find(({ code }) => code === tag.split("-")[0]?.toLowerCase())?.code;
};

/** Returns the language that a browser prefers, by its Accept-Language header. */
export const matchLanguage = (acceptLanguage: string | undefined): LanguageCode => {
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", quality = "q=1"] = part.trim().split(/\s*;\s*/);
      return { tag, quality: Number(quality.replace(/^q=/, "")) };
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality);
  for (const { tag } of wanted) {
    const code = closest(tag);
    if (code) return code;
  }
  return defaultLanguage;
};
