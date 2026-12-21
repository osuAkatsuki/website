import { expect, test } from "vitest";
import { daysHoursMinutes, formatLength } from "./format";
import {
  formatClock,
  formatDay,
  formatDayAndClock,
  formatDayOfMonth,
  formatDays,
  formatMonth,
  formatYears,
  formatYearsInFull,
  formatDaysInFull,
  shortTimeAgo,
  timeAgo,
  utcTime,
} from "./time";

const now = new Date("2026-12-20T12:00:00Z");
const before = (seconds: number) => new Date(now.getTime() - seconds * 1000);

test.each([
  [10, "now", undefined],
  [61, "1 minute ago", "1 min"],
  [3 * 3600, "3 hours ago", "3h"],
  [40 * 86_400, "1 month ago", "1m"],
  [4 * 366 * 86_400, "4 years ago", "4y"],
])("%d seconds ago", (seconds, long, short) => {
  expect(timeAgo(before(seconds), now, "en")).toBe(long);
  expect(shortTimeAgo(before(seconds), now, "en")).toBe(short);
});

test("times can be in the future, and in other languages", () => {
  expect(timeAgo(before(-3 * 86_400), now, "de")).toBe("in 3 Tagen");
});

test.each([
  [14, "0:14"],
  [185, "3:05"],
  [3729, "1:02:09"],
])("%d seconds are %s long", (seconds, expected) => {
  expect(formatLength(seconds)).toBe(expected);
});

test("days are written out or short", () => {
  expect(formatDaysInFull(30, "en")).toBe("30 days");
  expect(formatDays(30, "en")).toBe("30d");
});

test("a long time has days, hours and minutes", () => {
  expect(daysHoursMinutes(27_467_028)).toEqual({ days: 317, hours: 21, minutes: 43 });
});

test("a time of the day depends on the time zone, and so can the day", () => {
  const date = new Date("2025-12-28T02:34:59Z");
  expect(formatClock(date, "UTC")).toBe("02:34:59");
  expect(formatDayAndClock(date, "en", "America/Toronto")).toBe("27 December 2025 21:34:59");
  expect(formatDayAndClock(date, "de", "UTC")).toBe("28. Dezember 2025 02:34:59");
});

test.each([
  ["en", "Oct 3, 2017"],
  ["de", "3. Okt. 2017"],
  ["ja", "2017年10月3日"],
] as const)("days are short in %s, but have the name of their month", (language, expected) => {
  expect(formatDay(new Date("2017-10-03T12:00:00Z"), language, "UTC")).toBe(expected);
});

test.each([
  ["2026-12-21T00:00:04", "2026-12-21T00:00:04.000Z"],
  ["2026-12-21T18:03:54.185131", "2026-12-21T18:03:54.185Z"],
])("%s is a time in UTC", (text, time) => {
  expect(new Date(utcTime(text)).toISOString()).toBe(time);
});

test("days of a month", () => {
  expect(formatDayOfMonth(new Date("2026-10-01T00:00:00Z"), "en")).toBe("Oct 1");
  expect(formatDayOfMonth(new Date("2026-10-01T00:00:00Z"), "de")).toBe("1. Okt.");
});

test("a month has its year", () => {
  expect(formatMonth(new Date("2017-12-04T12:00:00Z"), "en", "UTC")).toBe("Dec 2017");
});

test("years are written out or short", () => {
  expect(formatYears(1, "en")).toBe("1y");
  expect(formatYearsInFull(1, "en")).toBe("1 year");
});
