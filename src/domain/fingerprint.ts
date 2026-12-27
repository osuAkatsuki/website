/** Returns a short text that's the same for the same text, and almost certainly another one for any other. */
export const fingerprintOf = (text: string): string => {
  let sum = 0;
  for (const character of text) sum = (Math.imul(sum, 31) + (character.codePointAt(0) ?? 0)) >>> 0;
  return sum.toString(36);
};
