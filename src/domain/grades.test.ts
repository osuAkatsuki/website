import { expect, test } from "vitest";
import { gradeOf, type Play } from "./grades";

const hits = (great: number, good = 0, meh = 0, misses = 0, mods = 0): Play => ({
  mods,
  accuracy: 0,
  count_300: great,
  count_100: good,
  count_50: meh,
  count_miss: misses,
  passed: true,
});

test.each([
  ["SS", hits(100)],
  ["SSHD", hits(100, 0, 0, 0, 8)],
  ["S", hits(95, 5)],
  ["SHD", hits(95, 5, 0, 0, 1024)],
  ["A", hits(95, 0, 5)],
  ["A", hits(95, 4, 0, 1)],
  ["A", hits(85, 15)],
  ["B", hits(85, 14, 0, 1)],
  ["B", hits(75, 25)],
  ["C", hits(65, 35)],
  ["D", hits(50, 50)],
] as const)("%s in osu!", (grade, play) => {
  expect(gradeOf(0, play)).toBe(grade);
});

test("catch and mania go by accuracy, with their own limits", () => {
  const play = { ...hits(1), accuracy: 96 };
  expect(gradeOf(2, play)).toBe("A");
  expect(gradeOf(3, play)).toBe("S");
});

test("plays that weren't finished are an F", () => {
  expect(gradeOf(0, { ...hits(100), passed: false })).toBe("F");
});
