import { expect, test } from "vitest";
import type { BeatmapSearchChoice } from "#/api/beatmapSearch";
import { longestLength, mostBpm, mostPp, mostStars } from "#/domain/searches";
import { addressOf, addressWith } from "./address";

const choice: BeatmapSearchChoice = {
  text: "",
  mode: 0,
  variant: 0,
  status: "ranked",
  onlyAkatsuki: false,
  mods: undefined,
  keys: undefined,
  tags: [],
  pp: { min: 0, max: mostPp },
  stars: { min: 0, max: mostStars },
  length: { min: 0, max: longestLength },
  bpm: { min: 0, max: mostBpm },
  onlyNew: false,
  sort: "popular",
  page: 3,
};

/** What's in the address besides the mode, which is always there. */
const searchOf = ({ search }: ReturnType<typeof addressOf>) =>
  Object.fromEntries(
    Object.entries(search).filter(([name, value]) => name !== "mode" && value !== undefined),
  );

test("only what differs from a search without a choice is in the address", () => {
  expect(searchOf(addressOf({ ...choice, page: 1 }))).toEqual({});
  expect(
    searchOf(addressOf({ ...choice, mods: ["HD", "DT", "HR"], stars: { min: 5, max: mostStars } })),
  ).toEqual({
    ...{ mods: "HDDTHR", min: 5, p: 3 },
  });
});

test("one style is a number in the address, as the router reads it", () => {
  expect(searchOf(addressWith(choice, { tags: [15] }))).toEqual({ tags: 15 });
  expect(searchOf(addressWith(choice, { tags: [15, 34] }))).toEqual({ tags: "15-34" });
});

test("what a search is sorted by stays only if somebody chose it", () => {
  // With a style, it's by how well that fits.
  expect(addressWith(choice, { tags: [15] }).search.sort).toBeUndefined();
  expect(addressWith({ ...choice, sort: "pp" }, { tags: [15] }).search.sort).toBe("pp");
  // Loved beatmaps have no pp.
  expect(addressWith({ ...choice, sort: "pp" }, { status: "loved" }).search.sort).toBeUndefined();
  expect(addressWith({ ...choice, sort: "plays" }, { status: "loved" }).search.sort).toBe("plays");
  const byMatch = { ...choice, tags: [15], sort: "match" } as const;
  expect(addressWith(byMatch, { tags: [] }).search.sort).toBeUndefined();
});
