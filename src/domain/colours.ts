/** Returns whether something that a player entered is a colour such as #abc or #a0b1c2, and safe to put into CSS. */
export const isColour = (text: string): boolean => /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(text);

/** Returns a colour such as "#f6a" with all six digits, because the colour inputs of browsers need them. */
export const withSixDigits = (colour: string): string =>
  colour.length === 4 ? colour.replace(/[\da-f]/gi, "$&$&") : colour;
