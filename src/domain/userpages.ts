const longest = 65_535;

/** The limit counts bytes, and many letters need more than one. */
export const isTooLongForUserpage = (text: string): boolean =>
  text.length > longest || new TextEncoder().encode(text).length > longest;
