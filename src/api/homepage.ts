import { z } from "zod/mini";
import type { ModeChoice } from "#/domain/modes";
import { avatarUrls } from "./avatarUrls";
import { get } from "./client";

const trendingBeatmap = z.object({
  beatmap_id: z.number(),
  beatmapset_id: z.number(),
  song_name: z.string(),
  play_count: z.number(),
});

export type TrendingBeatmap = z.infer<typeof trendingBeatmap>;

/** The numbers are null until they've been counted. */
const homepage = z.object({
  players: z.nullable(z.number()),
  scores: z.nullable(z.number()),
  beatmaps: z.nullable(z.number()),
  hours_played: z.nullable(z.number()),
  trending_beatmaps: z.array(trendingBeatmap),
});

/** Returns what the homepage shows, whatever the mode. */
export const fetchHomepage = () => get("/homepage", {}, homepage);

const play = {
  userid: z.number(),
  username: z.string(),
  avatar_urls: avatarUrls,
  beatmap_id: z.number(),
  beatmapset_id: z.number(),
  song_name: z.string(),
  pp: z.number(),
  mods: z.number(),
  accuracy: z.number(),
};
const firstPlace = z.object({ ...play, score_time: z.string() });
const highPpPlay = z.object({ ...play, time: z.string() });

export type ActivityPlay = z.infer<typeof highPpPlay>;

/** Returns the newest first places, and what gave a lot of pp in the last 24 hours. */
export const fetchActivity = async ({ mode, variant }: ModeChoice) => {
  const { first_places, high_pp } = await get(
    "/homepage/activity",
    { mode, rx: variant },
    z.object({ first_places: z.array(firstPlace), high_pp: z.array(highPpPlay) }),
  );
  return {
    firstPlaces: first_places.map(({ score_time, ...rest }): ActivityPlay => ({
      ...rest,
      time: score_time,
    })),
    highPp: high_pp,
  };
};
