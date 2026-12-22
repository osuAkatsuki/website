/** Something can move to the next page while somebody reads the one before. */
export const withoutDuplicates = <T>(items: readonly T[], idOf: (item: T) => string | number): T[] => [
  ...new Map(items.map((item) => [idOf(item), item])).values(),
];
