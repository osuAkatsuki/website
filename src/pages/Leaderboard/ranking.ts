import { defaultStringifySearch, type LinkProps } from "@tanstack/react-router";
import type { ClanLeaderboardChoice } from "#/api/clans";
import type { LeaderboardChoice } from "#/api/leaderboard";
import type { TopPlaysChoice } from "#/api/topPlays";
import type { useShownWhileLoading } from "#/components/useShownWhileLoading";
import type { ModeChoice } from "#/domain/modes";
import { type ModFilter, modFilterIn, modFilterText } from "#/domain/mods";
import { type ClanSort, defaultSorts } from "#/domain/rankings";

/** Which leaderboard is shown, and what's chosen on it. */
export type Ranking =
  | { of: "players"; choice: LeaderboardChoice }
  | { of: "clans"; sort: ClanSort; choice: ClanLeaderboardChoice }
  | { of: "plays"; choice: TopPlaysChoice };

export type PlayerRanking = Extract<Ranking, { of: "players" }>;
export type ClanRanking = Extract<Ranking, { of: "clans" }>;
export type PlayRanking = Extract<Ranking, { of: "plays" }>;

/** What the tables of all leaderboards get. */
export interface RankingTableProps<Choice> {
  choice: Choice;
  /** The page that was chosen, which can still be loading. */
  chosenPage: number;
  linkToPage: (page: number) => LinkProps;
  /** Says if the rows are still those of the last choice. */
  shown: ReturnType<typeof useShownWhileLoading>[1];
}

/** Returns the leaderboard of players, sorted by pp or by score, of the same mode and country. */
export const playersBy = (ranking: Ranking, sort: LeaderboardChoice["sort"]): Ranking => {
  const { mode, variant } = ranking.choice;
  const country = ranking.of === "players" ? ranking.choice.country : undefined;
  return { of: "players", choice: { mode, variant, sort, page: 1, country } };
};

/** Returns the leaderboard of clans, sorted in a way, of the same mode. */
export const clansBy = (ranking: Ranking, sort: ClanSort): Ranking => {
  const { mode, variant } = ranking.choice;
  return { of: "clans", sort, choice: { mode, variant, page: 1 } };
};

/** Returns the top plays with these mods, or with any, of the same mode. */
export const playsWith = (ranking: Ranking, mods?: ModFilter): Ranking => {
  const { mode, variant } = ranking.choice;
  return { of: "plays", choice: { mode, variant, mods, page: 1 } };
};

/** Returns the same leaderboard with something else chosen that all of them have, such as the page. */
const withChoice = <R extends Ranking>(ranking: R, change: Partial<ClanLeaderboardChoice>): R => ({
  ...ranking,
  choice: { ...ranking.choice, ...change },
});

/** Returns the same leaderboard in another mode, from its first page. */
export const inMode = (ranking: Ranking, { mode, variant }: ModeChoice): Ranking =>
  ranking.of === "plays"
    ? { of: "plays", choice: { mode, variant, mods: modFilterIn(mode, ranking.choice.mods), page: 1 } }
    : withChoice(ranking, { mode, variant, page: 1 });

export const onPage = (ranking: Ranking, page: number) => withChoice(ranking, { page });

/** Returns where a leaderboard is. Its address leaves out what's chosen without it, such as the first page. */
export const addressOf = (ranking: Ranking) => {
  const { mode, variant, page } = ranking.choice;
  const p = page === 1 ? undefined : page;
  if (ranking.of === "clans") {
    const sort = ranking.sort === defaultSorts.clans ? undefined : ranking.sort;
    return { to: "/leaderboard", search: { of: "clans", mode, rx: variant, sort, p } } as const;
  }
  if (ranking.of === "plays") {
    const mods = ranking.choice.mods && modFilterText(ranking.choice.mods);
    return { to: "/leaderboard", search: { of: "plays", mode, rx: variant, mods, p } } as const;
  }
  const { sort, country } = ranking.choice;
  return {
    to: "/leaderboard",
    search: { mode, rx: variant, sort: sort === defaultSorts.players ? undefined : sort, country, p },
  } as const;
};

/**
 * Returns the address that search engines show for a leaderboard in a mode: its first page, by its usual sort, of all
 * countries and with any mods. The others show the same otherwise, and change daily.
 */
export const canonicalPathOf = (of: Ranking["of"], { mode, variant }: ModeChoice): string => {
  const choice = { mode, variant, page: 1 };
  const rankings: Record<Ranking["of"], Ranking> = {
    players: { of: "players", choice: { ...choice, sort: defaultSorts.players } },
    clans: { of: "clans", sort: defaultSorts.clans, choice },
    plays: { of: "plays", choice },
  };
  const { to, search } = addressOf(rankings[of]);
  return to + defaultStringifySearch(search);
};
