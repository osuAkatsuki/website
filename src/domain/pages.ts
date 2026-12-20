const beatmap = /^\/b\/\d+$/;

/**
 * Returns whether two addresses are the same page with something else chosen on it. They usually only differ in what's
 * behind the question mark, but each difficulty of a beatmap has an address of its own.
 */
export const isSamePage = (from: string, to: string): boolean =>
  from === to || (beatmap.test(from) && beatmap.test(to));
