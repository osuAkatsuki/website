import { createFileRoute } from "@tanstack/react-router";
import { loadDocuments } from "#/i18n/documents";

/** What the pages below /doc have in common: the list of documents. */
export const Route = createFileRoute("/doc")({
  loader: async ({ context: { i18n } }) => {
    const documents = await loadDocuments(i18n.language);
    return documents.map(({ slug, title }) => ({ slug, title }));
  },
});
