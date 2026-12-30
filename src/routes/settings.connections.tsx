import { createFileRoute } from "@tanstack/react-router";
import { ConnectionSettings } from "#/pages/Settings/ConnectionSettings";
import { connectionsQuery } from "#/queries/connections";
import { load } from "#/queries/load";

export const Route = createFileRoute("/settings/connections")({
  staticData: { settingsTitle: (t) => t("Connections") },
  loader: async ({ context: { queryClient } }) => {
    await load(queryClient, connectionsQuery);
  },
  component: ConnectionSettings,
});
