import { createFileRoute } from "@tanstack/react-router";
import { DataSettings } from "#/pages/Settings/DataSettings";

export const Route = createFileRoute("/settings/data")({
  staticData: { settingsTitle: (t) => t("Your data") },
  component: DataSettings,
});
