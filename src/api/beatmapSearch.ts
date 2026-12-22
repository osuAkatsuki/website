import { z } from "zod/mini";
import type { Mode } from "#/domain/modes";
import { mostStars, type StarRange } from "#/domain/searches";
import { get } from "./client";

const foundDifficulty = z.object({
  beatmap_id: z.number(),
  name: z.string(),
  /** Null if it isn't known yet. */
  stars: z.nullable(z.number()),
  /** The API's numbers for ranked, approved and loved. */
  status: z.literal([2, 3, 5]),
  /** Also unranked and qualified. Null if it isn't known. */
  osu_status: z.nullable(z.literal([0, 2, 3, 4, 5])),
  bpm: z.number(),
  hit_length: z.number(),
});

export type FoundDifficulty = z.infer<typeof foundDifficulty>;

const foundBeatmapset = z.object({
  id: z.number(),
  artist: z.string(),
  title: z.string(),
  /** Empty if it isn't known. */
  creator: z.string(),
  /** Of the difficulties that the search fits. It's what "Most played" sorts by. */
  play_count: z.number(),
  /** Who last gave it a status that it doesn't have on osu!, unless nobody did or their profile is hidden. */
  nominated_by: z.nullable(z.object({ id: z.number(), username: z.string() })),
  nominated_at: z.nullable(z.string()),
  /** At least one, from easy to hard, also those that the search doesn't fit. */
  difficulties: z.array(foundDifficulty),
});

export type FoundBeatmapset = z.infer<typeof foundBeatmapset>;

export interface BeatmapSearchChoice {
  text: string;
  mode: Mode;
  /** Whether to leave out what has the same status on osu!. */
  onlyAkatsuki: boolean;
  status: "ranked" | "loved" | undefined;
  stars: StarRange;
  sort: "newest" | "plays" | "stars";
  page: number;
}

export const beatmapsetsPerPage = 24;

/** Returns a page of the beatmapsets with a difficulty that fits, and how many there are on all pages. */
export const searchBeatmapsets = ({
  text,
  mode,
  onlyAkatsuki,
  status,
  stars,
  sort,
  page,
}: BeatmapSearchChoice) =>
  get(
    "/beatmapsets/search",
    {
      q: text || undefined,
      mode,
      only_akatsuki: onlyAkatsuki ? 1 : undefined,
      status,
      min_stars: stars.min || undefined,
      max_stars: stars.max < mostStars ? stars.max : undefined,
      sort,
      p: page,
      l: beatmapsetsPerPage,
    },
    z.object({ found: z.number(), beatmapsets: z.array(foundBeatmapset) }),
  );
