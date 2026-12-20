import { createFileRoute } from "@tanstack/react-router";
import { UserpageSettings } from "#/pages/Settings/UserpageSettings";
import { load } from "#/queries/load";
import { userpageQuery } from "#/queries/profile";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/userpage")({
  beforeLoad: requireLogin,
  loader: async ({ context: { queryClient, player } }) => {
    await load(queryClient, userpageQuery(player.id));
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Userpage"))],
  }),
  component: UserpageSettings,
});
