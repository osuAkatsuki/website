/** The leaderboards: of players by performance or by score, and of clans. */
export type Board = "pp" | "score" | "clans";

/** Clans are ranked by how many first places their members have, or by their performance. */
export type ClanSort = "1s" | "pp";

/** What the leaderboards are sorted by when their address doesn't say. */
export const defaultSorts = { players: "pp", clans: "1s" } as const;

interface LeaderboardAddress {
  of?: string | undefined;
  sort?: string | undefined;
}

/** Returns which leaderboard an address shows. A sort that the leaderboard doesn't have counts as missing. */
export const boardOf = ({ of, sort }: LeaderboardAddress): Board => {
  if (of === "clans") return "clans";
  return sort === "score" ? sort : defaultSorts.players;
};

/** Returns how an address sorts the leaderboard of clans. */
export const clanSortOf = ({ sort }: LeaderboardAddress): ClanSort =>
  sort === "pp" ? sort : defaultSorts.clans;
