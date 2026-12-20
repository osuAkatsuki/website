import { createFileRoute } from "@tanstack/react-router";
import { Premium } from "#/pages/Premium/Premium";
import { load } from "#/queries/load";
import { premiumQuery } from "#/queries/premium";
import { sessionQuery } from "#/queries/session";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/premium")({
  loader: async ({ context: { queryClient } }) => {
    if (await load(queryClient, sessionQuery)) await load(queryClient, premiumQuery);
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Akatsuki+ Membership"))],
  }),
  component: Premium,
});
