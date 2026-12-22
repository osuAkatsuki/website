import { expect, test } from "vitest";
import { boardOf, clanSortOf } from "./rankings";

test.each([
  [{}, "pp"],
  [{ sort: "pp" }, "pp"],
  [{ sort: "score" }, "score"],
  [{ sort: "1s" }, "pp"],
  [{ of: "clans" }, "clans"],
  [{ of: "plays", sort: "score" }, "plays"],
  [{ of: "clans", sort: "score" }, "clans"],
  [{ of: "players", sort: "score" }, "score"],
])("%o shows the leaderboard by %s", (address, board) => {
  expect(boardOf(address)).toBe(board);
});

test.each([
  [{}, "1s"],
  [{ sort: "pp" }, "pp"],
  [{ sort: "score" }, "1s"],
])("%o sorts clans by %s", (address, sort) => {
  expect(clanSortOf(address)).toBe(sort);
});
