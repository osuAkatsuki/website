import { createFileRoute } from "@tanstack/react-router";
import { UserpageSettings } from "#/pages/Settings/UserpageSettings";
import { loadNewest } from "#/queries/load";
import { userpageQuery } from "#/queries/profile";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/userpage")({
  beforeLoad: requireLogin,
  loader: async ({ context: { queryClient, player } }) => {
    await loadNewest(queryClient, userpageQuery(player.id));
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Userpage"))],
  }),
  component: UserpageSettings,
});
