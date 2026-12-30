import { createFileRoute } from "@tanstack/react-router";
import { BackgroundSettings } from "#/pages/Settings/BackgroundSettings";
import { load } from "#/queries/load";
import { profileQuery } from "#/queries/profile";
import { requirePermission } from "./-access";

export const Route = createFileRoute("/settings/profbackground")({
  staticData: { settingsTitle: (t) => t("Profile background") },
  beforeLoad: requirePermission("haveProfileBackground"),
  loader: async ({ context: { queryClient, player } }) => {
    await load(queryClient, profileQuery(player.id));
  },
  component: BackgroundSettings,
});
