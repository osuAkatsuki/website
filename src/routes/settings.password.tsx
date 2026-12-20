import { createFileRoute } from "@tanstack/react-router";
import { PasswordSettings } from "#/pages/Settings/PasswordSettings";
import { loadNewest } from "#/queries/load";
import { settingsQuery } from "#/queries/settings";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/password")({
  beforeLoad: requireLogin,
  loader: async ({ context: { queryClient } }) => {
    await loadNewest(queryClient, settingsQuery);
  },
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Email & Password"))] }),
  component: PasswordSettings,
});
