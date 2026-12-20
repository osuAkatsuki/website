/** Returns the items sorted by a value that each of them has. Equal ones keep their order. */
export const sortedBy = <T>(
  items: readonly T[],
  valueOf: (item: T) => number | string,
  descending = false,
): T[] => {
  const direction = descending ? -1 : 1;
  return items.toSorted((a, b) => {
    const [first, second] = [valueOf(a), valueOf(b)];
    if (first === second) return 0;
    return first < second ? -direction : direction;
  });
};
