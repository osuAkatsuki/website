import type { LinkProps } from "@tanstack/react-router";
import type { ClanLeaderboardChoice } from "#/api/clans";
import type { LeaderboardChoice } from "#/api/leaderboard";
import type { useShownWhileLoading } from "#/components/useShownWhileLoading";
import type { ModeChoice } from "#/domain/modes";

/** Clans are ranked by how many first places their members have, or by their performance. */
export type ClanSort = "1s" | "pp";

/** Which leaderboard is shown, and what's chosen on it. */
export type Ranking =
  | { of: "players"; choice: LeaderboardChoice }
  | { of: "clans"; sort: ClanSort; choice: ClanLeaderboardChoice };

export type PlayerRanking = Extract<Ranking, { of: "players" }>;
export type ClanRanking = Extract<Ranking, { of: "clans" }>;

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

/** Returns the same leaderboard in another mode, from its first page. */
export const inMode = (ranking: Ranking, { mode, variant }: ModeChoice): Ranking =>
  ranking.of === "players"
    ? { ...ranking, choice: { ...ranking.choice, mode, variant, page: 1 } }
    : { ...ranking, choice: { ...ranking.choice, mode, variant, page: 1 } };

export const onPage = (ranking: Ranking, page: number): Ranking =>
  ranking.of === "players"
    ? { ...ranking, choice: { ...ranking.choice, page } }
    : { ...ranking, choice: { ...ranking.choice, page } };

/** Returns where a leaderboard is. Its address leaves out what's chosen without it, such as the first page. */
export const addressOf = (ranking: Ranking) => {
  const { mode, variant, page } = ranking.choice;
  const p = page === 1 ? undefined : page;
  if (ranking.of === "clans") {
    const sort = ranking.sort === "pp" ? ranking.sort : undefined;
    return { to: "/leaderboard", search: { of: "clans", mode, rx: variant, sort, p } } as const;
  }
  const { sort, country } = ranking.choice;
  return {
    to: "/leaderboard",
    search: { mode, rx: variant, sort: sort === "score" ? sort : undefined, country, p },
  } as const;
};
