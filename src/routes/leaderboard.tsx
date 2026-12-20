import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { SessionUser } from "#/api/session";
import { chooseMode } from "#/domain/modes";
import { Leaderboard } from "#/pages/Leaderboard/Leaderboard";
import type { Ranking } from "#/pages/Leaderboard/ranking";
import { clansByFirstPlacesQuery, clansByPerformanceQuery } from "#/queries/clans";
import { leaderboardQuery } from "#/queries/leaderboard";
import { load, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { countryParam, modeParam, oneOfParam, pageParam, variantParam } from "./-searchParams";

const searchSchema = z.object({
  /** Without it, it's the leaderboard of players. */
  of: oneOfParam(["clans"]),
  mode: modeParam,
  rx: variantParam,
  sort: oneOfParam(["pp", "score", "1s"]),
  country: countryParam,
  p: pageParam,
});

/**
 * Without a mode in the address, players see their favourite one. A sort that the leaderboard doesn't have counts as
 * missing, and so does a country on the leaderboard of clans.
 */
const toRanking = (search: z.infer<typeof searchSchema>, user: SessionUser | null): Ranking => {
  const choice = {
    ...chooseMode({ mode: search.mode, variant: search.rx }, user?.favourite_mode),
    page: search.p ?? 1,
  };
  if (search.of === "clans") return { of: "clans", sort: search.sort === "pp" ? "pp" : "1s", choice };
  const sort = search.sort === "score" ? "score" : "pp";
  return { of: "players", choice: { ...choice, sort, country: search.country } };
};

export const Route = createFileRoute("/leaderboard")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    const ranking = toRanking(deps, await load(queryClient, sessionQuery));
    if (ranking.of === "players") startLoading(queryClient, leaderboardQuery(ranking.choice));
    else if (ranking.sort === "1s") startLoading(queryClient, clansByFirstPlacesQuery(ranking.choice));
    else startLoading(queryClient, clansByPerformanceQuery(ranking.choice));
  },
  head: ({ match: { search, context } }) => ({
    meta: [pageTitle(search.of === "clans" ? context.i18n.t("Clans") : context.i18n.t("Leaderboard"))],
  }),
  component: LeaderboardRoute,
});

function LeaderboardRoute() {
  return <Leaderboard ranking={toRanking(useLiveAddress(searchSchema).search, useSession())} />;
}
