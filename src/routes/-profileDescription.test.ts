import { expect, test } from "vitest";
import { createI18n } from "#/i18n/I18n";
import { describePlayer } from "./-profileDescription";

const english = createI18n("en", {});
const shown = { mode: 0, variant: 1, rank: 12, pp: 23_887, accuracy: 93.6604, playcount: 6273 } as const;

test.each([
  [shown, "CA", "Mika is #12 in Standard Relax, with 23,887pp and 93.66% accuracy. A player from Canada."],
  // Those who stopped playing for a while have no rank.
  [
    { ...shown, rank: null },
    "CA",
    "Mika has 23,887pp and 93.66% accuracy in Standard Relax. A player from Canada.",
  ],
  [
    { ...shown, rank: null, pp: 0, playcount: 0 },
    "CA",
    "Mika hasn't played Standard Relax yet. A player from Canada.",
  ],
  // The country of some players is unknown.
  [shown, "XX", "Mika is #12 in Standard Relax, with 23,887pp and 93.66% accuracy."],
])("%o from %s", (statistics, country, description) => {
  expect(describePlayer({ username: "Mika", country, shown: statistics }, english)).toBe(description);
});
