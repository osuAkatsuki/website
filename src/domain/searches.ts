/** How many characters the API accepts in a search, whatever they are */
export const longestSearch = 100;

/** The stars or pp that somebody searches for */
export interface Range {
  min: number;
  max: number;
}

/** A range that goes up to here has no upper limit. */
export const mostStars = 10;

/** The same for pp */
export const mostPp = 1500;
/** In seconds, with the speed of the mods */
export const longestLength = 360;
/** With the speed of the mods */
export const mostBpm = 400;

/** The key counts that enough mania beatmaps have to search for them. */
export const searchedKeyCounts = [4, 5, 6, 7, 8, 9, 10] as const;
export type SearchedKeyCount = (typeof searchedKeyCounts)[number];

/** As many tags as can be searched for at once */
export const mostTags = 3;

/** The mods that we know the pp for: none, HR, DT, and HD with DT, with the numbers of the game. */
export const modsForPp = [0, 16, 64, 72] as const;
export type ModsForPp = (typeof modsForPp)[number];
