import { chooseMode, type Mode, type ModeChoice, type Variant } from "./modes";

/** Beatmaps for osu! can be played in the other modes too. All others are only for their own. */
export const hasOtherModes = (beatmapMode: Mode): boolean => beatmapMode === 0;

/** Returns the leaderboard of a beatmap that somebody asked for, or the closest one that it has. */
export const leaderboardOf = (
  beatmapMode: Mode,
  wanted: { mode?: Mode | undefined; variant?: Variant | undefined },
): ModeChoice =>
  chooseMode({ mode: hasOtherModes(beatmapMode) ? wanted.mode : beatmapMode, variant: wanted.variant });
