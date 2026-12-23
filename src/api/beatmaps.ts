import { z } from "zod/mini";
import { scoresRankedBy } from "#/domain/beatmaps";
import { type ModeChoice, modes } from "#/domain/modes";
import { get } from "./client";

/** The API's numbers for unranked, ranked, approved, qualified and loved. */
const statusHere = z.literal([0, 2, 3, 4, 5]);

/** Also -1 if osu! no longer has it. */
export const statusOnOsu = z.literal([-1, 0, 2, 3, 4, 5]);

/** Who last gave a beatmap a status that it doesn't have on osu!, unless nobody did or their profile is hidden. */
export const nominatedBy = z.nullable(z.object({ id: z.number(), username: z.string() }));

const difficulty = z.object({
  beatmap_id: z.number(),
  name: z.string(),
  mode: z.literal(modes),
  stars: z.number(),
  bpm: z.number(),
  ar: z.number(),
  od: z.number(),
  cs: z.number(),
  hp: z.number(),
  /** In seconds, with and without the breaks. */
  length: z.number(),
  hit_length: z.number(),
  max_combo: z.number(),
  play_count: z.number(),
  pass_count: z.number(),
  status: statusHere,
  osu_status: statusOnOsu,
  nominated_by: nominatedBy,
  /** Also null if the time isn't known. */
  nominated_at: z.nullable(z.string()),
});

const beatmapset = z.object({
  id: z.number(),
  artist: z.string(),
  title: z.string(),
  creator: z.string(),
  source: z.string(),
  updated_at: z.string(),
  /** Sorted by mode, and from easy to hard. */
  difficulties: z.array(difficulty),
});

export type Difficulty = z.infer<typeof difficulty>;
export type Beatmapset = z.infer<typeof beatmapset>;

/** Returns the beatmapset that a beatmap belongs to. Refuses with not_found. */
export const fetchBeatmapset = (beatmapId: number) =>
  get("/beatmapset", { beatmap_id: beatmapId }, beatmapset);

const score = z.object({
  id: z.string(),
  score: z.number(),
  accuracy: z.number(),
  max_combo: z.number(),
  pp: z.number(),
  mods: z.number(),
  count_300: z.number(),
  count_100: z.number(),
  count_50: z.number(),
  count_miss: z.number(),
  time: z.string(),
  user: z.object({ id: z.number(), username: z.string(), country: z.string(), privileges: z.number() }),
});

export type BeatmapScore = z.infer<typeof score>;

/** The API's names of what scores are ranked by. */
const sortFields = { score: "score", pp: "pp" } as const;

export interface BeatmapScoresChoice extends ModeChoice {
  beatmapId: number;
}

/** Returns the best score of each of the best players, sorted by what they're ranked by. */
export const fetchBeatmapScores = async ({ beatmapId, mode, variant }: BeatmapScoresChoice) => {
  const { scores } = await get(
    "/scores",
    { b: beatmapId, m: mode, relax: variant, sort: `${sortFields[scoresRankedBy(variant)]},desc`, l: 50 },
    z.object({ scores: z.nullable(z.array(score)) }),
  );
  return scores ?? [];
};
