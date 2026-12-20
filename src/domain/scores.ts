/**
 * What became of a play, as the API has it: 0 if the player quit, 1 if they failed, and 2 if they passed, or 3 for their
 * best score on the beatmap.
 */
type Completion = number;

export const isPassed = (completed: Completion): boolean => completed >= 2;

/** Only a player's best score on a beatmap counts for their pp, and is on its leaderboard. */
export const isBest = (completed: Completion): boolean => completed === 3;
