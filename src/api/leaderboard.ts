import { z } from "zod/mini";
import type { ModeChoice, RankedKeyCount } from "#/domain/modes";
import { avatarUrls } from "./avatarUrls";
import { get } from "./client";

const player = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  avatar_urls: avatarUrls,
  privileges: z.number(),
  chosen_mode: z.object({
    ranked_score: z.number(),
    pp: z.number(),
    accuracy: z.number(),
    playcount: z.number(),
    level: z.number(),
  }),
  /** In the same leaderboard. Null for who had no rank then, and always by score. */
  rank_30_days_ago: z.nullable(z.number()),
});

export type LeaderboardPlayer = z.infer<typeof player>;

export interface LeaderboardChoice extends ModeChoice {
  sort: "pp" | "score";
  page: number;
  country?: string | undefined;
}

export const playersPerPage = 50;

/** `perPage` can be up to 500. */
export const fetchLeaderboard = async (
  { mode, variant, sort, page, country }: LeaderboardChoice,
  perPage = playersPerPage,
) => {
  const { users } = await get(
    "/leaderboard",
    { mode, rx: variant, sort, p: page, l: perPage, country },
    z.object({ users: z.nullable(z.array(player)) }),
  );
  return users ?? [];
};

const maniaKeyPlayer = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  avatar_urls: avatarUrls,
  privileges: z.number(),
  pp: z.number(),
  accuracy: z.number(),
});

export interface ManiaKeyLeaderboardChoice {
  keys: RankedKeyCount;
  page: number;
  country?: string | undefined;
}

/** Returns the players with the most pp from ranked mania beatmaps with so many keys, `playersPerPage` of them. */
export const fetchManiaKeyLeaderboard = async ({ keys, page, country }: ManiaKeyLeaderboardChoice) => {
  const { users } = await get(
    "/leaderboard/mania",
    { keys, p: page, country },
    z.object({ users: z.array(maniaKeyPlayer) }),
  );
  return users;
};

/** Returns the countries of our players, those with the most first. */
export const fetchCountries = async () => {
  const { countries } = await get("/leaderboard/countries", {}, z.object({ countries: z.array(z.string()) }));
  return countries;
};
