import { z } from "zod/mini";
import { statsMode } from "#/domain/modes";
import { get, orNull } from "./client";
import type { PlaysChoice } from "./playerScores";

export type HistoryKind = "rank" | "pp";

export interface HistoryPoint {
  value: number;
  /** Null if we don't know it, and only there for ranks. */
  countryRank?: number | null;
}

export interface History {
  kind: HistoryKind;
  /** One for each day. The last one is from today. */
  points: HistoryPoint[];
}

/** In milliseconds. It's less than for the API, as pages can do without it. */
const timeout = 5000;

/**
 * Asks profile-history-service, which has nothing about players who are restricted, or who haven't got any pp for two
 * months.
 */
const fetchHistoryData = async <T>(path: string, choice: PlaysChoice, schema: z.ZodMiniType<T>) => {
  const answer = await orNull(
    get(
      `/profile-history/${path}`,
      { user_id: choice.playerId, mode: statsMode(choice) },
      z.object({ data: z.optional(schema) }),
      timeout,
    ),
  );
  return answer?.data ?? null;
};

const rankHistory = z.object({
  captures: z.array(z.object({ overall: z.number(), country: z.nullable(z.number()) })),
});

const ppHistory = z.object({ captures: z.array(z.object({ pp: z.number() })) });

/** Returns a player's rank or pp in the last 90 days, or null if there is nothing about it. */
export const fetchHistory = async (kind: HistoryKind, choice: PlaysChoice): Promise<History | null> => {
  if (kind === "rank") {
    const ranks = await fetchHistoryData("rank", choice, rankHistory);
    return (
      ranks && {
        kind,
        points: ranks.captures.map((day) => ({ value: day.overall, countryRank: day.country })),
      }
    );
  }
  const pp = await fetchHistoryData("pp", choice, ppHistory);
  return pp && { kind, points: pp.captures.map((day) => ({ value: day.pp })) };
};

const peakRank = z.object({ rank: z.number(), captured_at: z.string() });

/** Returns the best global rank that a player ever had, or null. */
export const fetchPeakRank = (choice: PlaysChoice) => fetchHistoryData("peak-rank", choice, peakRank);
