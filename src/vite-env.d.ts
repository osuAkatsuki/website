/// <reference types="vite/client" />

/** Made by scripts/documents.ts. */
declare module "virtual:documents" {
  import type { LanguageCode } from "#/domain/languages";
  import type { DocumentFile } from "#/i18n/documents";
  export const documentLists: Record<LanguageCode, () => Promise<{ documents: DocumentFile[] }>>;
}
