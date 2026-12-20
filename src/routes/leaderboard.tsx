import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { LeaderboardChoice } from "#/api/leaderboard";
import type { SessionUser } from "#/api/session";
import { chooseMode } from "#/domain/modes";
import { Leaderboard } from "#/pages/Leaderboard/Leaderboard";
import { countriesQuery, leaderboardQuery } from "#/queries/leaderboard";
import { load, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { countryParam, modeParam, oneOfParam, pageParam, variantParam } from "./-searchParams";

const searchSchema = z.object({
  mode: modeParam,
  rx: variantParam,
  sort: oneOfParam(["pp", "score"]),
  p: pageParam,
  country: countryParam,
});

/** Without a mode in the address, players see their favourite one. */
const toChoice = (search: z.infer<typeof searchSchema>, user: SessionUser | null): LeaderboardChoice => ({
  ...chooseMode({ mode: search.mode, variant: search.rx }, user?.favourite_mode),
  sort: search.sort ?? "pp",
  page: search.p ?? 1,
  country: search.country,
});

export const Route = createFileRoute("/leaderboard")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    startLoading(queryClient, leaderboardQuery(toChoice(deps, await load(queryClient, sessionQuery))));
    startLoading(queryClient, countriesQuery);
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Leaderboard"))],
  }),
  component: LeaderboardRoute,
});

function LeaderboardRoute() {
  return <Leaderboard choice={toChoice(useLiveAddress(searchSchema).search, useSession())} />;
}
