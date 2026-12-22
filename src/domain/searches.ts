/** How many characters the API accepts in a search, whatever they are */
export const longestSearch = 100;

/** The stars that somebody searches for */
export interface StarRange {
  min: number;
  max: number;
}

/** A range that goes up to here has no upper limit. */
export const mostStars = 10;
