import { chooseMode, type Mode, type ModeChoice, modes, type Variant } from "./modes";

/** Beatmaps for osu! can be played in the other modes too. All others are only for their own. */
const hasOtherModes = (beatmapMode: Mode): boolean => beatmapMode === 0;

/** The modes that a beatmap has leaderboards in. */
export const leaderboardModes = (beatmapMode: Mode): readonly Mode[] =>
  hasOtherModes(beatmapMode) ? modes : [beatmapMode];

/** Returns the leaderboard of a beatmap that somebody asked for, or the closest one that it has. */
export const leaderboardOf = (
  beatmapMode: Mode,
  wanted: { mode?: Mode | undefined; variant?: Variant | undefined },
): ModeChoice =>
  chooseMode({ mode: hasOtherModes(beatmapMode) ? wanted.mode : beatmapMode, variant: wanted.variant });

/** What the scores on a beatmap are ranked by: their score in vanilla, and their pp with relax and autopilot. */
export const scoresRankedBy = (variant: Variant): "score" | "pp" => (variant === 0 ? "score" : "pp");

/** Returns the song of a beatmap, such as "xi - FREEDOM DiVE", and its difficulty, from "xi - FREEDOM DiVE [FOUR DIMENSIONS]". */
export const splitSongName = (songName: string): { song: string; difficulty?: string } => {
  const { song, difficulty } = /^(?<song>.+) \[(?<difficulty>.+)\]$/.exec(songName)?.groups ?? {};
  return song && difficulty ? { song, difficulty } : { song: songName };
};
