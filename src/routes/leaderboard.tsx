import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { SessionUser } from "#/api/session";
import { lastTopPlaysPage } from "#/api/topPlays";
import { addressIn } from "#/domain/languages";
import { chooseMode, modeInTitles } from "#/domain/modes";
import { filterModsOf, modFilterOf, parseModFilter } from "#/domain/mods";
import { boardOf, clanSortOf } from "#/domain/rankings";
import { logoUrl, socialTags } from "#/domain/socialTags";
import { Leaderboard } from "#/pages/Leaderboard/Leaderboard";
import { canonicalPathOf, type Ranking } from "#/pages/Leaderboard/ranking";
import { clansByFirstPlacesQuery, clansByPerformanceQuery } from "#/queries/clans";
import { leaderboardQuery, maniaKeyLeaderboardQuery } from "#/queries/leaderboard";
import { load, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { topPlaysQuery } from "#/queries/topPlays";
import { languageLinks } from "./-languageLinks";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import {
  countryParam,
  keysParam,
  modeParam,
  modsParam,
  oneOfParam,
  pageParam,
  variantParam,
} from "./-searchParams";

const searchSchema = z.object({
  /** Without it, it's the leaderboard of players. */
  of: oneOfParam(["clans", "plays"]),
  mode: modeParam,
  rx: variantParam,
  sort: oneOfParam(["pp", "score", "1s"]),
  /** Only the leaderboard of mania players by pp has it. */
  keys: keysParam,
  country: countryParam,
  /** Only top plays have it. */
  mods: modsParam,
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
  if (board === "plays") {
    const page = choice.page > lastTopPlaysPage ? 1 : choice.page;
    return {
      of: "plays",
      choice: {
        ...choice,
        page,
        mods: modFilterOf(filterModsOf(choice.mode), parseModFilter(search.mods ?? "")),
      },
    };
  }
  const keys = choice.mode === 3 && board === "pp" ? search.keys : undefined;
  return { of: "players", keys, choice: { ...choice, sort: board, country: search.country } };
};

export const Route = createFileRoute("/leaderboard")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    const ranking = toRanking(deps, await load(queryClient, sessionQuery));
    if (ranking.of === "players") {
      const { keys, choice } = ranking;
      if (keys) startLoading(queryClient, maniaKeyLeaderboardQuery({ ...choice, keys }));
      else startLoading(queryClient, leaderboardQuery(choice));
    } else if (ranking.of === "plays") startLoading(queryClient, topPlaysQuery(ranking.choice));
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
    const values = { mode: modeInTitles({ mode, variant }) };
    const texts = {
      players: [
        t("{{ mode }} leaderboard", values),
        t("The best {{ mode }} players on Akatsuki, ranked by pp and by score.", values),
      ],
      clans: [
        t("{{ mode }} clan leaderboard", values),
        t("The best {{ mode }} clans on Akatsuki, ranked by first places and by pp.", values),
      ],
      plays: [
        t("{{ mode }} top plays", values),
        t(
          "The {{ mode }} plays with the most pp on Akatsuki, with any mods or those that you choose.",
          values,
        ),
      ],
    } as const;
    const [title, description] = texts[of];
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
