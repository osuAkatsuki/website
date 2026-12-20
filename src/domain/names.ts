/** How wide bold letters of Rubik are compared to their size, and 0.74 for all others. */
const letterWidths = [
  { letters: /[mMwW]/, width: 0.91 },
  { letters: /[ iljI[\]frt1-]/, width: 0.48 },
  { letters: /[a-z]/, width: 0.64 },
];

/**
 * Returns about how wide a name is in bold letters, compared to the size of the font. Styles can use it to fit
 * the name into a space, without measuring it in the browser.
 */
export const nameWidth = (name: string): number =>
  Array.from(
    name,
    (letter) => letterWidths.find(({ letters }) => letters.test(letter))?.width ?? 0.74,
  ).reduce((total, width) => total + width, 0);
