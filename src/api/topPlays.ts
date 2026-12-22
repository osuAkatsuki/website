import { z } from "zod/mini";
import { type ModFilter, modFilterBits } from "#/domain/mods";
import type { ModeChoice } from "#/domain/modes";
import { get } from "./client";
import { playerScore } from "./playerScores";

const topPlay = z.extend(playerScore, {
  user: z.object({ id: z.number(), username: z.string(), country: z.string(), privileges: z.number() }),
});

export type TopPlay = z.infer<typeof topPlay>;

export interface TopPlaysChoice extends ModeChoice {
  /** Without it, it's plays with any mods. */
  mods?: ModFilter | undefined;
  page: number;
}

export const topPlaysPerPage = 50;
/** The API has no further ones. */
export const lastTopPlaysPage = 10;

/** Returns a page of the plays of all players, those with the most pp first. */
export const fetchTopPlays = async ({ mode, variant, mods, page }: TopPlaysChoice) => {
  const { scores } = await get(
    "/scores/top",
    { mode, rx: variant, mods: mods && modFilterBits(mods), p: page },
    z.object({ scores: z.array(topPlay) }),
  );
  return scores;
};
