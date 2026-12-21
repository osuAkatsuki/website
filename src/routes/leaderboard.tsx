import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { SessionUser } from "#/api/session";
import { addressIn } from "#/domain/languages";
import { chooseMode, modeNamesInTitles, variantNames } from "#/domain/modes";
import { boardOf, clanSortOf } from "#/domain/rankings";
import { logoUrl, socialTags } from "#/domain/socialTags";
import { Leaderboard } from "#/pages/Leaderboard/Leaderboard";
import { canonicalPathOf, type Ranking } from "#/pages/Leaderboard/ranking";
import { clansByFirstPlacesQuery, clansByPerformanceQuery } from "#/queries/clans";
import { leaderboardQuery } from "#/queries/leaderboard";
import { load, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { languageLinks } from "./-languageLinks";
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

/** Without a mode in the address, players see their favourite one. Clans have no country. */
const toRanking = (search: z.infer<typeof searchSchema>, user: SessionUser | null): Ranking => {
  const choice = {
    ...chooseMode({ mode: search.mode, variant: search.rx }, user?.favourite_mode),
    page: search.p ?? 1,
  };
  const board = boardOf(search);
  if (board === "clans") return { of: "clans", sort: clanSortOf(search), choice };
  return { of: "players", choice: { ...choice, sort: board, country: search.country } };
};

export const Route = createFileRoute("/leaderboard")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    const ranking = toRanking(deps, await load(queryClient, sessionQuery));
    if (ranking.of === "players") startLoading(queryClient, leaderboardQuery(ranking.choice));
    else if (ranking.sort === "1s") startLoading(queryClient, clansByFirstPlacesQuery(ranking.choice));
    else startLoading(queryClient, clansByPerformanceQuery(ranking.choice));
    // Which mode is shown can depend on who is logged in.
    const { mode, variant } = ranking.choice;
    return { of: ranking.of, mode, variant };
  },
  head: ({ match, loaderData }) => {
    if (!loaderData) return {};
    const { t, language } = match.context.i18n;
    const { of, mode, variant } = loaderData;
    const values = { mode: modeNamesInTitles[mode], variant: variantNames[variant] };
    const [title, description] =
      of === "clans"
        ? [
            t("{{ mode }} {{ variant }} clan leaderboard", values),
            t(
              "The best {{ mode }} {{ variant }} clans on Akatsuki, ranked by first places and by pp.",
              values,
            ),
          ]
        : [
            t("{{ mode }} {{ variant }} leaderboard", values),
            t("The best {{ mode }} {{ variant }} players on Akatsuki, ranked by pp and by score.", values),
          ];
    const path = canonicalPathOf(of, { mode, variant });
    return {
      meta: [
        pageTitle(title),
        ...socialTags({ title, description, image: logoUrl, path: addressIn(path, language) }),
      ],
      links: languageLinks(path, language),
    };
  },
  component: LeaderboardRoute,
});

function LeaderboardRoute() {
  return <Leaderboard ranking={toRanking(useLiveAddress(searchSchema).search, useSession())} />;
}
