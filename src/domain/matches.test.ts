import { describe, expect, test } from "vitest";
import { isOver, mergeEvents, newsStart, splitAtGames, type Team, teamResults } from "./matches";

describe("teamResults", () => {
  const play = (team: Team, score: number, accuracy: number, passed = true) => ({
    team,
    score,
    accuracy,
    passed,
    max_combo: score / 10,
  });
  const plays = [play(1, 1000, 90), play(1, 2000, 100), play(2, 2500, 99), play(2, 9000, 100, false)];

  test("scores are added up, without those who failed", () => {
    expect(teamResults(0, plays)).toEqual({ blue: 3000, red: 2500 });
    expect(teamResults(3, plays)).toEqual({ blue: 3000, red: 2500 });
  });
  test("accuracy and combo are averages", () => {
    expect(teamResults(1, plays)).toEqual({ blue: 95, red: 99 });
    expect(teamResults(2, plays)).toEqual({ blue: 150, red: 250 });
  });
  test("a team in which everybody failed has nothing", () => {
    expect(teamResults(1, [play(1, 1000, 90, false)])).toEqual({ blue: 0, red: 0 });
  });
});

const other = (id: number) => ({ id, game: null });
const game = (id: number, scores = 0) => ({ id, game: { scores } });

test("loaded events replace known ones, and are in order", () => {
  expect(mergeEvents([other(3), game(4)], [other(1), game(4, 2), other(5)])).toEqual([
    other(1),
    other(3),
    game(4, 2),
    other(5),
  ]);
});

describe("newsStart", () => {
  test("includes the last game, whose scores may be missing", () => {
    expect(newsStart([game(1), game(4), other(5), other(6)])).toBe(3);
  });
  test("is the last event without a recent game", () => {
    expect(newsStart([other(5), other(6)])).toBe(6);
    expect(newsStart([game(1), ...Array.from({ length: 50 }, (_, index) => other(index + 2))])).toBe(51);
  });
});

describe("isOver", () => {
  const ended = { end_time: "2026-12-20T10:00:00Z", latest_event_id: 9 };
  test("is true once the last event of an ended match is there", () => {
    expect(isOver(ended, undefined, other(9))).toBe(true);
    expect(isOver(ended, undefined, other(8))).toBe(false);
    expect(isOver({ ...ended, end_time: null }, other(9), other(9))).toBe(false);
  });
  test("is also true if an answer had nothing new, because the API leaves out players who are gone", () => {
    expect(isOver(ended, other(8), other(8))).toBe(true);
    expect(isOver(ended, undefined, undefined)).toBe(true);
  });
});

test("games are apart from what happened between them", () => {
  const events = [other(1), other(2), game(3), game(4), other(5)];
  expect(splitAtGames(events)).toEqual([[other(1), other(2)], [game(3)], [game(4)], [other(5)]]);
});
