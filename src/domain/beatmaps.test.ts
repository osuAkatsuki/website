import { expect, test } from "vitest";
import { leaderboardModes, leaderboardOf, scoresRankedBy } from "./beatmaps";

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

test("scores are ranked by score in vanilla, and by pp with relax and autopilot", () => {
  expect([0, 1, 2].map((variant) => scoresRankedBy(variant as 0 | 1 | 2))).toEqual(["score", "pp", "pp"]);
});

test("beatmaps for osu! have leaderboards in all modes, and others only in theirs", () => {
  expect(leaderboardModes(0)).toEqual([0, 1, 2, 3]);
  expect(leaderboardModes(1)).toEqual([1]);
});
