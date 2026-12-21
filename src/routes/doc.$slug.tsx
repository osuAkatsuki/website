import { createFileRoute, getRouteApi, notFound, redirect } from "@tanstack/react-router";
import { z } from "zod/mini";
import { languages } from "#/domain/languages";
import { loadDocuments } from "#/i18n/documents";
import { DocumentNotFound, DocumentPage } from "#/pages/Documents/DocumentPage";
import { canonicalLink } from "./-canonical";
import { pageTitle } from "./-pageTitle";
import { oneOfParam } from "./-searchParams";

const searchSchema = z.object({
  /** Shows the document in another language than the rest of the website. */
  lang: oneOfParam(languages.map(({ code }) => code)),
});

export const Route = createFileRoute("/doc/$slug")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { i18n }, params: { slug }, deps: { lang } }) => {
    const documents = await loadDocuments(lang ?? i18n.language);
    const document = documents.find((other) => other.slug === slug);
    if (!document) {
      const renamed = documents.find(({ oldId }) => oldId === slug);
      if (!renamed) throw notFound();
      throw redirect({ to: "/doc/$slug", params: { slug: renamed.slug }, search: { lang }, statusCode: 301 });
    }
    const { title, language, outdated, load } = document;
    return { title, language, outdated, html: (await load()).html };
  },
  head: ({ match, loaderData, params }) => {
    const title = loaderData?.title ?? match.context.i18n.t("Documentation file not found!");
    return {
      meta: [pageTitle(title)],
      links: loaderData ? [canonicalLink(`/doc/${params.slug}`)] : [],
    };
  },
  component: DocumentRoute,
  notFoundComponent: DocumentNotFoundRoute,
});

const parent = getRouteApi("/doc");

function DocumentRoute() {
  return <DocumentPage document={Route.useLoaderData()} documents={parent.useLoaderData()} />;
}

function DocumentNotFoundRoute() {
  return <DocumentNotFound documents={parent.useLoaderData()} />;
}
