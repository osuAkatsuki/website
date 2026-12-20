import { createFileRoute } from "@tanstack/react-router";
import { ClanSettings } from "#/pages/ClanSettings/ClanSettings";
import { clanQuery, ownClanQuery } from "#/queries/clans";
import { load, loadNewest } from "#/queries/load";
import { requireLogin } from "./-access";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/settings/clansettings")({
  beforeLoad: requireLogin,
  loader: async ({ context: { queryClient } }) => {
    const clan = await loadNewest(queryClient, ownClanQuery);
    if (clan) await load(queryClient, clanQuery(String(clan.id)));
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Clan Settings"))],
  }),
  component: ClanSettings,
});
