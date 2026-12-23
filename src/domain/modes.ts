/** osu!, taiko, catch and mania, with the numbers that the game and the API use. */
export const modes = [0, 1, 2, 3] as const;
export type Mode = (typeof modes)[number];

/** Vanilla, relax and autopilot. Each has its own leaderboards. */
export const variants = [0, 1, 2] as const;
export type Variant = (typeof variants)[number];

const modesOfVariant: Record<Variant, readonly Mode[]> = {
  0: [0, 1, 2, 3],
  1: [0, 1, 2],
  2: [0],
};

export const isPlayable = (mode: Mode, variant: Variant): boolean => modesOfVariant[variant].includes(mode);

/** A mode of a variant. Each of them has its own leaderboards and statistics. */
export interface ModeChoice {
  mode: Mode;
  variant: Variant;
}

/**
 * Returns what to show for what somebody asked for, which may not exist, such as mania with relax. A mode is more
 * important than a variant. Without a mode it's the favourite one, or osu! if the variant doesn't have it.
 */
export const chooseMode = (
  wanted: { mode?: Mode | undefined; variant?: Variant | undefined },
  favourite: Mode = 0,
): ModeChoice => {
  const { variant = 0 } = wanted;
  const mode = wanted.mode ?? (isPlayable(favourite, variant) ? favourite : 0);
  return { mode, variant: isPlayable(mode, variant) ? variant : 0 };
};

/** The key counts of mania that have a leaderboard of their own. */
export const rankedKeyCounts = [4, 7] as const;
export type RankedKeyCount = (typeof rankedKeyCounts)[number];

/** The number for both together, which profile-history-service and the database use. */
export const statsMode = ({ mode, variant }: ModeChoice): number => mode + 4 * variant;

/** Returns the mode in a number for mode and variant together. */
export const modeOfStatsMode = (combined: number): Mode => (combined % 4) as Mode;

// These are names, so they're the same in every language.
export const modeNames: Record<Mode, string> = { 0: "osu!", 1: "Taiko", 2: "Catch", 3: "Mania" };
export const variantNames: Record<Variant, string> = { 0: "Vanilla", 1: "Relax", 2: "Autopilot" };

/**
 * Returns what titles and descriptions of our pages call a mode, such as "Taiko Relax", or only "Relax" for the first
 * one. They're about Akatsuki, so they don't have the game's name.
 */
export const modeInTitles = ({ mode, variant }: ModeChoice): string =>
  mode === 0 ? variantNames[variant] : `${modeNames[mode]} ${variantNames[variant]}`;
