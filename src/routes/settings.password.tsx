import { createFileRoute } from "@tanstack/react-router";
import { PasswordSettings } from "#/pages/Settings/PasswordSettings";
import { loadNewest } from "#/queries/load";
import { settingsQuery } from "#/queries/settings";

export const Route = createFileRoute("/settings/password")({
  staticData: { settingsTitle: (t) => t("Email & Password") },
  loader: async ({ context: { queryClient } }) => {
    await loadNewest(queryClient, settingsQuery);
  },
  component: PasswordSettings,
});
