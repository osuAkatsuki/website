import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchHistory, fetchPeakRank, type HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { profileKey } from "./profile";

export const historyQuery = (kind: HistoryKind, choice: PlaysChoice) =>
  queryOptions({
    queryKey: [...profileKey(choice.playerId), "history", kind, choice],
    queryFn: () => fetchHistory(kind, choice),
    // `Loading` tries once more, which is enough for something that pages can do without.
    retry: false,
  });

/** Returns how a player's rank or pp changed, or null if we don't know. */
export const useHistory = (kind: HistoryKind, choice: PlaysChoice) =>
  useSuspenseQuery(historyQuery(kind, choice)).data;

export const peakRankQuery = (choice: PlaysChoice) =>
  queryOptions({
    queryKey: [...profileKey(choice.playerId), "peak rank", choice],
    queryFn: () => fetchPeakRank(choice),
    // `Loading` tries once more, which is enough for something that pages can do without.
    retry: false,
  });

/** Returns a player's best rank, or null if there is none. */
export const usePeakRank = (choice: PlaysChoice) => useSuspenseQuery(peakRankQuery(choice)).data;
