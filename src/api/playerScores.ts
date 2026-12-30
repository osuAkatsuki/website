import { z } from "zod/mini";
import type { ModeChoice, Variant } from "#/domain/modes";
import { get, sendOnly } from "./client";

const beatmap = z.object({
  beatmap_id: z.number(),
  beatmapset_id: z.number(),
  song_name: z.string(),
  max_combo: z.number(),
});

export const playerScore = z.object({
  id: z.string(),
  score: z.number(),
  pp: z.number(),
  accuracy: z.number(),
  max_combo: z.number(),
  full_combo: z.boolean(),
  /** The bits of the mods. */
  mods: z.number(),
  count_300: z.number(),
  count_100: z.number(),
  count_50: z.number(),
  count_geki: z.number(),
  count_katu: z.number(),
  count_miss: z.number(),
  time: z.string(),
  play_mode: z.literal([0, 1, 2, 3]),
  /** See `isPassed` and `isBest`. */
  completed: z.number(),
  pinned: z.boolean(),
  beatmap,
});

export type PlayerScore = z.infer<typeof playerScore>;

/** Whose plays, and of which leaderboards. */
export interface PlaysChoice extends ModeChoice {
  playerId: number;
}

/** `first` are first places, and `recent` those of the last day. */
export type ScoreList = "pinned" | "best" | "first" | "recent";

export const scoresPerPage = 10;

/**
 * Returns the first page of scores, or the one after the score with the id `after`. `total` says how many there are, but
 * only for first places.
 */
export const fetchPlayerScores = async (
  list: ScoreList,
  { playerId, mode, variant }: PlaysChoice,
  after?: string,
) => {
  const { scores, total } = await get(
    `/users/scores/${list}`,
    { id: playerId, mode, rx: variant, after, l: scoresPerPage },
    z.object({ scores: z.nullable(z.array(playerScore)), total: z.optional(z.number()) }),
  );
  return { scores: scores ?? [], total };
};

export const setPinned = (scoreId: string, variant: Variant, pinned: boolean) =>
  sendOnly(`/users/scores/${pinned ? "pin" : "unpin"}`, { id: scoreId, rx: variant });

const playedBeatmap = z.object({ playcount: z.number(), beatmap });

export type PlayedBeatmap = z.infer<typeof playedBeatmap>;

export const beatmapsPerPage = 5;

/** Returns a page of the beatmaps that a player played the most. */
export const fetchMostPlayed = async ({ playerId, mode, variant }: PlaysChoice, page: number) => {
  const { most_played_beatmaps } = await get(
    "/users/most_played",
    { id: playerId, mode, rx: variant, p: page, l: beatmapsPerPage },
    z.object({ most_played_beatmaps: z.nullable(z.array(playedBeatmap)) }),
  );
  return most_played_beatmaps ?? [];
};
