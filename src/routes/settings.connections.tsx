import { createFileRoute } from "@tanstack/react-router";
import { ConnectionSettings } from "#/pages/Settings/ConnectionSettings";
import { connectionsQuery } from "#/queries/connections";
import { load } from "#/queries/load";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/connections")({
  beforeLoad: requireLogin,
  loader: async ({ context: { queryClient } }) => {
    await load(queryClient, connectionsQuery);
  },
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Connections"))] }),
  component: ConnectionSettings,
});
