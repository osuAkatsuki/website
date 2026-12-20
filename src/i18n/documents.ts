import { documentLists } from "virtual:documents";
import type { LanguageCode } from "#/domain/languages";

/** A document in docs/, as scripts/documents.ts describes it. */
export interface DocumentFile {
  /** Its name in the address. */
  slug: string;
  title: string;
  /** The language that it's written in, which is English if there's no translation. */
  language: LanguageCode;
  /** The English version has changed since this was translated. */
  outdated: boolean;
  /** What old links call it instead of its slug. */
  oldId?: string;
  load: () => Promise<{ html: string }>;
}

/** Returns all documents in a language. */
export const loadDocuments = async (language: LanguageCode): Promise<readonly DocumentFile[]> =>
  (await documentLists[language]()).documents;
