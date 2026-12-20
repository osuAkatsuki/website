const largest = 2 ** 31 - 1;

/** Returns the id in an address, or undefined if it can't be one. Nothing can be found with numbers out of range. */
export const parseId = (text: string): number | undefined => {
  const id = /^\d{1,10}$/.test(text) ? Number(text) : 0;
  return id >= 1 && id <= largest ? id : undefined;
};
