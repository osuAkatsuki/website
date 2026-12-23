import { z } from "zod/mini";
import type { Mode } from "#/domain/modes";
import { get } from "./client";

const beatmapTag = z.object({
  id: z.number(),
  /** Starts with a group, as in "skillset/tech". */
  name: z.string(),
  description: z.string(),
  /** How many difficulties have it. */
  beatmaps: z.number(),
});

export type BeatmapTag = z.infer<typeof beatmapTag>;

/** Returns osu!'s tags that beatmaps of a mode can be searched by, the most common ones first. */
export const fetchBeatmapTags = async (mode: Mode): Promise<BeatmapTag[]> => {
  const { tags } = await get("/beatmap_tags", { mode }, z.object({ tags: z.array(beatmapTag) }));
  return tags;
};
