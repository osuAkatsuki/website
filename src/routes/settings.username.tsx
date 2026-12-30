import { createFileRoute } from "@tanstack/react-router";
import { UsernameSettings } from "#/pages/Settings/UsernameSettings";

export const Route = createFileRoute("/settings/username")({
  staticData: { settingsTitle: (t) => t("Change Username") },
  component: UsernameSettings,
});
