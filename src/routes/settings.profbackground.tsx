import { createFileRoute } from "@tanstack/react-router";
import { BackgroundSettings } from "#/pages/Settings/BackgroundSettings";
import { load } from "#/queries/load";
import { profileQuery } from "#/queries/profile";
import { requirePermission } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/profbackground")({
  beforeLoad: requirePermission("haveProfileBackground"),
  loader: async ({ context: { queryClient, player } }) => {
    await load(queryClient, profileQuery(player.id));
  },
  head: ({ match }) => ({ meta: [pageTitle(match.context.i18n.t("Profile background"))] }),
  component: BackgroundSettings,
});
