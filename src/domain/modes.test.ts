import { expect, test } from "vitest";
import { chooseMode, modeInTitles, modeOfStatsMode, modes, statsMode, variants } from "./modes";

test.each([
  ["nothing wanted", {}, { mode: 3, variant: 0 }],
  ["a mode", { mode: 1 }, { mode: 1, variant: 0 }],
  ["both", { mode: 2, variant: 1 }, { mode: 2, variant: 1 }],
  ["a variant without the favourite mode", { variant: 1 }, { mode: 0, variant: 1 }],
  ["a mode without the variant", { mode: 3, variant: 1 }, { mode: 3, variant: 0 }],
] as const)("a mania player's profile with %s", (_, wanted, shown) => {
  expect(chooseMode(wanted, 3)).toEqual(shown);
});

test("visitors without a favourite mode see osu!", () => {
  expect(chooseMode({})).toEqual({ mode: 0, variant: 0 });
  expect(chooseMode({ variant: 2 })).toEqual({ mode: 0, variant: 2 });
});

test.each(variants)("the mode can be read from the number for mode and variant %d together", (variant) => {
  for (const mode of modes) expect(modeOfStatsMode(statsMode({ mode, variant }))).toBe(mode);
});

test("titles name the mode, except the first one", () => {
  expect(modeInTitles({ mode: 0, variant: 1 })).toBe("Relax");
  expect(modeInTitles({ mode: 1, variant: 1 })).toBe("Taiko Relax");
});
