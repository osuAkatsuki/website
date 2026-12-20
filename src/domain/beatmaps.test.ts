import { expect, test } from "vitest";
import { leaderboardOf } from "./beatmaps";

test("beatmaps for osu! have leaderboards in every mode", () => {
  expect(leaderboardOf(0, { mode: 2, variant: 1 })).toEqual({ mode: 2, variant: 1 });
  expect(leaderboardOf(0, {})).toEqual({ mode: 0, variant: 0 });
});

test("other beatmaps only have them in their own mode", () => {
  expect(leaderboardOf(1, { mode: 2, variant: 1 })).toEqual({ mode: 1, variant: 1 });
});

test("it's vanilla if the mode doesn't have the variant", () => {
  expect(leaderboardOf(3, { variant: 1 })).toEqual({ mode: 3, variant: 0 });
  expect(leaderboardOf(0, { mode: 1, variant: 2 })).toEqual({ mode: 1, variant: 0 });
});
