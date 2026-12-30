import { createFileRoute } from "@tanstack/react-router";
import { UserpageSettings } from "#/pages/Settings/UserpageSettings";
import { loadNewest } from "#/queries/load";
import { userpageQuery } from "#/queries/profile";

export const Route = createFileRoute("/settings/userpage")({
  staticData: { settingsTitle: (t) => t("Userpage") },
  loader: async ({ context: { queryClient, player } }) => {
    await loadNewest(queryClient, userpageQuery(player.id));
  },
  component: UserpageSettings,
});
