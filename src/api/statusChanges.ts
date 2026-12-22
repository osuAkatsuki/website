import { z } from "zod/mini";
import { get } from "./client";

/** The API's numbers for unranked, ranked and loved. */
const status = z.literal([0, 2, 5]);

export type GivenStatus = z.infer<typeof status>;

const statusChange = z.object({
  beatmapset_id: z.number(),
  /** One of the difficulties that got the status, and its name. */
  beatmap_id: z.number(),
  song_name: z.string(),
  /** How many difficulties got it. */
  difficulties: z.number(),
  status,
  /** Null for changes from before their time was recorded. */
  changed_at: z.nullable(z.string()),
});

export type StatusChange = z.infer<typeof statusChange>;

export const statusChangesPerPage = 10;

/** Returns a page of the beatmaps that a player ranked, loved or unranked, and how many of each there are. */
export const fetchStatusChanges = (playerId: number, page: number) =>
  get(
    "/users/beatmap_status_changes",
    { id: playerId, p: page, l: statusChangesPerPage },
    z.object({
      counts: z.array(z.object({ status, beatmapsets: z.number() })),
      changes: z.array(statusChange),
    }),
  );
