import { createFileRoute, getRouteApi, notFound, redirect } from "@tanstack/react-router";
import { addressIn } from "#/domain/languages";
import { logoUrl, socialTags } from "#/domain/socialTags";
import { loadDocuments } from "#/i18n/documents";
import { DocumentNotFound, DocumentPage } from "#/pages/Documents/DocumentPage";
import { languageLinks } from "./-languageLinks";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/doc/$slug")({
  loader: async ({ context: { i18n }, params: { slug } }) => {
    const documents = await loadDocuments(i18n.language);
    const document = documents.find((other) => other.slug === slug);
    if (!document) {
      const renamed = documents.find(({ oldId }) => oldId === slug);
      if (!renamed) throw notFound();
      throw redirect({ to: "/doc/$slug", params: { slug: renamed.slug }, search: true, statusCode: 301 });
    }
    const { title, language, outdated, load } = document;
    return { title, language, outdated, html: (await load()).html };
  },
  head: ({ match, loaderData, params }) => {
    const { t, language } = match.context.i18n;
    if (!loaderData) return { meta: [pageTitle(t("Documentation file not found!"))] };
    const { title } = loaderData;
    const path = `/doc/${params.slug}`;
    return {
      meta: [
        pageTitle(title),
        ...socialTags({
          title,
          description: t("The home of relaxed osu! gameplay"),
          image: logoUrl,
          path: addressIn(path, language),
        }),
      ],
      links: languageLinks(path, language),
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
