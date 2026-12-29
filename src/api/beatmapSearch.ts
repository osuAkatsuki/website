import { z } from "zod/mini";
import type { Mode, Variant } from "#/domain/modes";
import { type ModFilter, modFilterBits } from "#/domain/mods";
import {
  longestLength,
  mostBpm,
  mostPp,
  mostStars,
  type Range,
  type SearchedKeyCount,
} from "#/domain/searches";
import { nominatedBy, statusOnOsu } from "./beatmaps";
import { get } from "./client";

const foundDifficulty = z.object({
  beatmap_id: z.number(),
  name: z.string(),
  /** Null if it isn't known yet. */
  stars: z.nullable(z.number()),
  /** The API's numbers for ranked, approved and loved. */
  status: z.literal([2, 3, 5]),
  osu_status: statusOnOsu,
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
  /** Of all its ranked or all its loved difficulties, whether they fit or not. It's what "Most played" sorts by. */
  play_count: z.number(),
  nominated_by: nominatedBy,
  nominated_at: z.nullable(z.string()),
  /** At least one, from easy to hard, also those that the search doesn't fit. */
  difficulties: z.array(foundDifficulty),
  /** The difficulty and mods that fit best what was searched for */
  pick: z.object({
    beatmap_id: z.number(),
    mods: z.number(),
    /** For a play with 98% accuracy and no misses. Null for loved beatmaps, and if it isn't known. */
    pp: z.nullable(z.number()),
    /** With the mods. Null if they aren't known. */
    stars: z.nullable(z.number()),
    /** The share of active players who have it among their 50 best plays with these mods */
    popularity: z.number(),
    /** Those that players on osu! voted for, the most votes first. Their names start with a group, as in "skillset/tech". */
    tags: z.array(z.object({ id: z.number(), name: z.string(), votes: z.number() })),
  }),
});

export type FoundBeatmapset = z.infer<typeof foundBeatmapset>;

export interface BeatmapSearchChoice {
  text: string;
  mode: Mode;
  variant: Variant;
  /** Loved beatmaps give no pp, so there's no choice of the mods or the pp for them. */
  status: "ranked" | "loved";
  /** Whether to leave out what has the same status on osu!. */
  onlyAkatsuki: boolean;
  /** Without it, each beatmap is shown with the mods that most players farm it with. */
  mods: ModFilter | undefined;
  /** Only mania beatmaps have them. Without it, they're all found. */
  keys: SearchedKeyCount | undefined;
  /** The ids of osu!'s tags that a difficulty has to have, each of them */
  tags: readonly number[];
  /** These are all with the mods. */
  pp: Range;
  stars: Range;
  length: Range;
  bpm: Range;
  /** Leaves out what the player has a score on */
  onlyNew: boolean;
  /** By how well the tags fit it's "match", which needs tags. */
  sort: "popular" | "pp" | "newest" | "plays" | "match";
  page: number;
}

const beatmapsetsPerPage = 24;

/** Returns a page of the beatmapsets with a difficulty that fits, and whether there are more after it. */
export const searchBeatmapsets = (choice: BeatmapSearchChoice) =>
  get(
    "/beatmapsets/search",
    {
      q: choice.text || undefined,
      mode: choice.mode,
      playstyle: choice.variant,
      status: choice.status,
      only_akatsuki: choice.onlyAkatsuki ? 1 : undefined,
      mods: choice.mods && modFilterBits(choice.mods),
      keys: choice.keys,
      tags: choice.tags.join(",") || undefined,
      min_pp: choice.pp.min || undefined,
      max_pp: choice.pp.max < mostPp ? choice.pp.max : undefined,
      min_stars: choice.stars.min || undefined,
      max_stars: choice.stars.max < mostStars ? choice.stars.max : undefined,
      min_length: choice.length.min || undefined,
      max_length: choice.length.max < longestLength ? choice.length.max : undefined,
      min_bpm: choice.bpm.min || undefined,
      max_bpm: choice.bpm.max < mostBpm ? choice.bpm.max : undefined,
      not_played: choice.onlyNew ? 1 : undefined,
      sort: choice.sort,
      p: choice.page,
      l: beatmapsetsPerPage,
    },
    z.object({ has_more: z.boolean(), beatmapsets: z.array(foundBeatmapset) }),
  );
