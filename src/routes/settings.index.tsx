import { createFileRoute } from "@tanstack/react-router";
import { ProfileSettings } from "#/pages/Settings/ProfileSettings";
import { loadNewest } from "#/queries/load";
import { settingsQuery } from "#/queries/settings";

export const Route = createFileRoute("/settings/")({
  staticData: { settingsTitle: (t) => t("Settings") },
  loader: async ({ context: { queryClient } }) => {
    await loadNewest(queryClient, settingsQuery);
  },
  component: ProfileSettings,
});
