import { expect, test } from "vitest";
import { sortedBy } from "./sorting";

const plays = [
  { player: "b", pp: 100 },
  { player: "a", pp: 90 },
  { player: "c", pp: 100 },
];
const players = (sorted: typeof plays) => sorted.map(({ player }) => player).join("");

test("sorts numbers and texts in both directions", () => {
  expect(players(sortedBy(plays, ({ player }) => player))).toBe("abc");
  expect(players(sortedBy(plays, ({ player }) => player, true))).toBe("cba");
});

test("equal items keep their order in both directions", () => {
  expect(players(sortedBy(plays, ({ pp }) => pp))).toBe("abc");
  expect(players(sortedBy(plays, ({ pp }) => pp, true))).toBe("bca");
});
