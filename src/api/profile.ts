import { z } from "zod/mini";
import { type Mode, type ModeChoice, statsMode, type Variant } from "#/domain/modes";
import { avatarUrls } from "./avatarUrls";
import { backgroundUrls } from "./backgroundUrls";
import { get, orNull } from "./client";

const statistics = z.object({
  ranked_score: z.number(),
  total_score: z.number(),
  playcount: z.number(),
  /** In seconds. */
  playtime: z.number(),
  replays_watched: z.number(),
  total_hits: z.number(),
  /** The digits after the point say how far the next level is. */
  level: z.number(),
  accuracy: z.number(),
  pp: z.number(),
  global_leaderboard_rank: z.nullable(z.number()),
  country_leaderboard_rank: z.nullable(z.number()),
  max_combo: z.number(),
  grades: z.object({
    xh_count: z.number(),
    x_count: z.number(),
    sh_count: z.number(),
    s_count: z.number(),
    a_count: z.number(),
  }),
});

export type Statistics = z.infer<typeof statistics>;

const statisticsByMode = z.object({ std: statistics, taiko: statistics, ctb: statistics, mania: statistics });

const badge = z.object({
  id: z.optional(z.number()),
  name: z.string(),
  icon: z.string(),
  colour: z.string(),
});

export type Badge = z.infer<typeof badge>;

/** For a tournament. Its icon is the address of a picture. */
const tournamentBadge = z.object({ name: z.string(), icon: z.string() });

export type TournamentBadge = z.infer<typeof tournamentBadge>;

const background = z.object({
  /** Nothing, a picture, a colour or an animated picture. */
  type: z.literal([0, 1, 2, 3]),
  /** A colour, if it's one. */
  value: z.string(),
  /** Null if it isn't a picture. */
  urls: z.nullable(backgroundUrls),
});

export type Background = z.infer<typeof background>;

const maniaKeyRank = z.object({
  key_count: z.number(),
  global_rank: z.number(),
  country_rank: z.number(),
});

export type ManiaKeyRank = z.infer<typeof maniaKeyRank>;

const profile = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  avatar_urls: avatarUrls,
  privileges: z.number(),
  registered_on: z.string(),
  latest_activity: z.string(),
  user_title: z.object({ id: z.string(), title: z.string() }),
  favourite_mode: z.literal([0, 1, 2, 3]),
  followers: z.number(),
  clan: z.object({ id: z.number(), name: z.string(), tag: z.string() }),
  badges: z.nullable(z.array(badge)),
  custom_badge: z.nullable(badge),
  tbadges: z.nullable(z.array(tournamentBadge)),
  silence_info: z.object({ reason: z.string(), end: z.string() }),
  background: z.nullish(background),
  /** A colour such as "#ff66aa", or empty without one. Only with Akatsuki+, as the months. */
  accent_colour: z.optional(z.string()),
  /** How many months of Akatsuki+ were bought for the player in total. Those that the team gave don't count. */
  akatsuki_plus_months: z.optional(z.number()),
  /** On the leaderboards of 4K and 7K, without those that the player isn't on. */
  mania_key_ranks: z.optional(z.array(maniaKeyRank)),
  /** Of vanilla, relax and autopilot. */
  stats: z.tuple([statisticsByMode, statisticsByMode, statisticsByMode]),
});

export type Profile = z.infer<typeof profile>;

const nameInStatistics = { 0: "std", 1: "taiko", 2: "ctb", 3: "mania" } as const;

export const statisticsOf = ({ stats }: Profile, mode: Mode, variant: Variant): Statistics =>
  stats[variant][nameInStatistics[mode]];

/** Returns everything about a player but the userpage, or null if there is nobody with this id. */
export const fetchProfile = (id: number) => orNull(get("/users/full", { id }, profile));

/** Returns what a player wrote about themselves with BBCode, and the HTML that the API made of it. Both can be empty. */
export const fetchUserpage = async (id: number) => {
  const { userpage, userpage_compiled: html } = await get(
    "/users/userpage",
    { id, de: 1 },
    z.object({ userpage: z.string(), userpage_compiled: z.string() }),
  );
  return { text: userpage, html };
};

const achievement = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  /** The name of a picture. */
  icon: z.string(),
  achieved: z.boolean(),
});

export type Achievement = z.infer<typeof achievement>;

export interface AchievementsChoice extends ModeChoice {
  playerId: number;
  /** Whether those that the player doesn't have yet are returned too. */
  all: boolean;
}

export const fetchAchievements = async ({ playerId, all, ...choice }: AchievementsChoice) => {
  const { achievements } = await get(
    "/users/achievements",
    { id: playerId, mode: statsMode(choice), all: all ? "" : undefined },
    z.object({ achievements: z.array(achievement) }),
  );
  return achievements;
};

const dan = z.object({
  /** For how many keys the courses are, and whether they are about long notes. */
  ladder: z.literal(["4k", "4k_ln", "7k", "7k_ln"]),
  /** Counts from the easiest dan of the ladder, which is 1. */
  level: z.number(),
  name: z.string(),
  /** What a dan beyond the numbered ones is known by, such as a Greek letter. */
  symbol: z.nullable(z.string()),
  /** Whether staff gave it to the player, who proved it elsewhere. */
  granted: z.boolean(),
});

export type Dan = z.infer<typeof dan>;

/** Returns the highest dan that a player has in each ladder. Ladders without one are left out. */
export const fetchDans = async (playerId: number) => {
  const { dans } = await get("/users/dans", { id: playerId }, z.object({ dans: z.array(dan) }));
  return dans;
};
