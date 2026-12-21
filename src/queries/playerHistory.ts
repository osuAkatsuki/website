import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { fetchHistory, fetchPeakRank, type HistoryKind, type HistorySpan } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { profileKey } from "./profile";

export const historyQuery = (kind: HistoryKind, choice: PlaysChoice, span: HistorySpan = "recent") =>
  queryOptions({
    queryKey: [...profileKey(choice.playerId), "history", kind, span, choice],
    queryFn: () => fetchHistory(kind, choice, span),
    // `Loading` tries once more, which is enough for something that pages can do without.
    retry: false,
  });

/** Returns how a player's rank or pp changed, or null if we don't know. */
export const useHistory = (kind: HistoryKind, choice: PlaysChoice, span: HistorySpan = "recent") =>
  useSuspenseQuery(historyQuery(kind, choice, span)).data;

export const peakRankQuery = (choice: PlaysChoice) =>
  queryOptions({
    queryKey: [...profileKey(choice.playerId), "peak rank", choice],
    queryFn: () => fetchPeakRank(choice),
    // `Loading` tries once more, which is enough for something that pages can do without.
    retry: false,
  });

/** Returns a player's best rank, or null if there is none. */
export const usePeakRank = (choice: PlaysChoice) => useSuspenseQuery(peakRankQuery(choice)).data;

/** Returns a player's best rank if it's there already, and doesn't wait for it, for what can do without it. */
export const useLoadedPeakRank = (choice: PlaysChoice) => useQuery(peakRankQuery(choice)).data ?? null;
