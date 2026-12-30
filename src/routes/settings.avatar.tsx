import { createFileRoute } from "@tanstack/react-router";
import { AvatarSettings } from "#/pages/Settings/AvatarSettings";

export const Route = createFileRoute("/settings/avatar")({
  staticData: { settingsTitle: (t) => t("Avatar") },
  component: AvatarSettings,
});
