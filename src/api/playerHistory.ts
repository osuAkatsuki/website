import { z } from "zod/mini";
import { statsMode } from "#/domain/modes";
import { utcTime } from "#/domain/time";
import { get, orNull } from "./client";
import type { PlaysChoice } from "./playerScores";

export type HistoryKind = "rank" | "pp";

export interface HistoryPoint {
  /** In milliseconds since 1970. */
  time: number;
  value: number;
  /** Null if we don't know it, and only there for ranks. */
  countryRank?: number | null;
}

/** The last 90 records, a year, or all of them. Over 90 days, profile-history-service sends one record a week. */
export type HistorySpan = "recent" | "year" | "all";

/** What to ask profile-history-service for. Without days, it's the last 90 records. */
const daysOfSpan: Record<HistorySpan, number | undefined> = {
  recent: undefined,
  year: 365,
  // The most that it takes, which is more than Akatsuki is old
  all: 36_500,
};

export interface History {
  kind: HistoryKind;
  /** About how many days are between two records */
  daysApart: number;
  /** About one for each day, the oldest first. The last one is from now. */
  points: HistoryPoint[];
}

/** In milliseconds. It's less than for the API, as pages can do without it. */
const timeout = 5000;

/**
 * Asks profile-history-service, which has nothing about players who are restricted, or who haven't got any pp for two
 * months.
 */
const fetchHistoryData = async <T>(
  path: string,
  choice: PlaysChoice,
  schema: z.ZodMiniType<T>,
  days?: number,
) => {
  const answer = await orNull(
    get(
      `/profile-history/${path}`,
      { user_id: choice.playerId, mode: statsMode(choice), days },
      z.object({ data: z.optional(schema) }),
      timeout,
    ),
  );
  return answer?.data ?? null;
};

/** A time in UTC, without its zone, such as "2026-12-21T18:03:54.185131". */
const serverTime = z.string().check(z.regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?$/));

const rankHistory = z.object({
  captures: z.array(
    z.object({ captured_at: serverTime, overall: z.number(), country: z.nullable(z.number()) }),
  ),
});

const ppHistory = z.object({ captures: z.array(z.object({ captured_at: serverTime, pp: z.number() })) });

/** Returns a player's rank or pp in some span, or null if there is nothing about it. */
export const fetchHistory = async (
  kind: HistoryKind,
  choice: PlaysChoice,
  span: HistorySpan,
): Promise<History | null> => {
  const days = daysOfSpan[span];
  const daysApart = days === undefined ? 1 : 7;
  if (kind === "rank") {
    const ranks = await fetchHistoryData("rank", choice, rankHistory, days);
    return (
      ranks && {
        kind,
        daysApart,
        // A rank of 0 is one that wasn't known.
        points: ranks.captures
          .filter(({ overall }) => overall > 0)
          .map((day) => ({ time: utcTime(day.captured_at), value: day.overall, countryRank: day.country })),
      }
    );
  }
  const pp = await fetchHistoryData("pp", choice, ppHistory, days);
  return (
    pp && {
      kind,
      daysApart,
      points: pp.captures.map((day) => ({ time: utcTime(day.captured_at), value: day.pp })),
    }
  );
};

const peakRank = z.object({ rank: z.number(), captured_at: serverTime });

/** Returns the best global rank that a player ever had, and when, or null. */
export const fetchPeakRank = async (choice: PlaysChoice) => {
  const peak = await fetchHistoryData("peak-rank", choice, peakRank);
  return peak && { rank: peak.rank, time: utcTime(peak.captured_at) };
};
