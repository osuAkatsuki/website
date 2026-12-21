// payments-service gets these back from PayPal, and gives nobody Akatsuki+ if it expects something else.

/** In US dollars */
export const pricePerMonth = 5;

/** How many can be bought at once */
export const mostMonths = 36;

/** Returns what some months of Akatsuki+ cost, such as "15.00". */
export const premiumPrice = (months: number): string => (months * pricePerMonth).toFixed(2);

/** Returns what's written on the receipt, such as "3 months". It's the same in all languages. */
export const premiumPeriod = (months: number): string => `${months} month${months === 1 ? "" : "s"}`;

/** After how many months the badge of Akatsuki+ changes. Those with the most are first. */
export const milestones = [24, 12, 6] as const;

export type Milestone = (typeof milestones)[number];

/** Returns the last milestone that somebody has reached for whom some months of Akatsuki+ were bought in total. */
export const milestoneAfter = (months: number): Milestone | undefined =>
  milestones.find((milestone) => months >= milestone);
