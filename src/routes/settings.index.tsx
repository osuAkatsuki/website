import { createFileRoute } from "@tanstack/react-router";
import { ProfileSettings } from "#/pages/Settings/ProfileSettings";
import { loadNewest } from "#/queries/load";
import { settingsQuery } from "#/queries/settings";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/")({
  beforeLoad: requireLogin,
  loader: async ({ context: { queryClient } }) => {
    await loadNewest(queryClient, settingsQuery);
  },
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Settings"))] }),
  component: ProfileSettings,
});
