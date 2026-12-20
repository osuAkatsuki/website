import { z } from "zod/mini";
import { get } from "./client";

const score = z.object({
  id: z.number(),
  user: z.object({ id: z.number(), username: z.string(), country: z.string() }),
  team: z.literal([0, 1, 2]),
  passed: z.boolean(),
  mods: z.number(),
  score: z.number(),
  accuracy: z.number(),
  max_combo: z.number(),
  count_300: z.number(),
  count_100: z.number(),
  count_50: z.number(),
  count_miss: z.number(),
  count_geki: z.number(),
  count_katu: z.number(),
});

const game = z.object({
  id: z.number(),
  beatmap: z.object({
    id: z.number(),
    beatmapset_id: z.number(),
    artist: z.string(),
    title: z.string(),
    version: z.string(),
  }),
  /** Mode and variant together. */
  mode: z.number(),
  mods: z.nullable(z.number()),
  scoring_type: z.literal([0, 1, 2, 3]),
  team_type: z.literal([0, 1, 2, 3]),
  start_time: z.string(),
  end_time: z.nullable(z.string()),
  scores: z.nullable(z.array(score)),
});

const event = z.object({
  id: z.number(),
  type: z.string(),
  timestamp: z.string(),
  user: z.nullable(z.object({ id: z.number(), username: z.string() })),
  game: z.nullable(game),
});

const answer = z.object({
  match: z.object({ name: z.string(), end_time: z.nullable(z.string()) }),
  events: z.nullable(z.array(event)),
  first_event_id: z.number(),
  latest_event_id: z.number(),
  current_game_id: z.nullable(z.number()),
});

export type MatchScore = z.infer<typeof score>;
export type MatchGame = z.infer<typeof game>;
export type MatchEvent = z.infer<typeof event>;

/** Which events to load. Without it, it's the newest ones. */
export interface EventRange {
  before?: number;
  after?: number;
}

/** Returns a match with up to 100 of its events, the oldest first. Refuses with status 404 if there's none. */
export const fetchMatch = async (id: number, range: EventRange = {}) => {
  const { match, events, ...rest } = await get("/match", { id, limit: 100, ...range }, answer);
  return { ...match, ...rest, events: events ?? [] };
};

export type Match = Awaited<ReturnType<typeof fetchMatch>>;
