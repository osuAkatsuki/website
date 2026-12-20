import { createFileRoute } from "@tanstack/react-router";
import { teamBadges } from "#/domain/badges";
import { Team } from "#/pages/Team/Team";
import { badgeMembersQuery } from "#/queries/badges";
import { load } from "#/queries/load";
import { pageTitle } from "./-pageTitle";

export const Route = createFileRoute("/team")({
  loader: async ({ context: { queryClient } }) => {
    await Promise.all(Object.values(teamBadges).map((badge) => load(queryClient, badgeMembersQuery(badge))));
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Team"))],
  }),
  component: Team,
});
