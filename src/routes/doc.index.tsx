import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { DocumentList } from "#/pages/Documents/DocumentList";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/doc/")({
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Documentation"))] }),
  component: DocumentListRoute,
});

const parent = getRouteApi("/doc");

function DocumentListRoute() {
  return <DocumentList documents={parent.useLoaderData()} />;
}
