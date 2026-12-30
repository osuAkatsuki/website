import { createFileRoute } from "@tanstack/react-router";
import { ClanSettings } from "#/pages/ClanSettings/ClanSettings";
import { clanQuery, ownClanQuery } from "#/queries/clans";
import { load, loadNewest } from "#/queries/load";

export const Route = createFileRoute("/settings/clansettings")({
  staticData: { settingsTitle: (t) => t("Clan Settings") },
  loader: async ({ context: { queryClient } }) => {
    const clan = await loadNewest(queryClient, ownClanQuery);
    if (clan) await load(queryClient, clanQuery(String(clan.id)));
  },
  component: ClanSettings,
});
