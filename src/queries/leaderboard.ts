import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import type { ModeChoice } from "#/domain/modes";
import {
  fetchCountries,
  fetchLeaderboard,
  fetchManiaKeyLeaderboard,
  type LeaderboardChoice,
  type ManiaKeyLeaderboardChoice,
} from "#/api/leaderboard";

export const leaderboardQuery = (choice: LeaderboardChoice) =>
  queryOptions({ queryKey: ["leaderboard", choice], queryFn: () => fetchLeaderboard(choice) });

export const useLeaderboard = (choice: LeaderboardChoice) => useSuspenseQuery(leaderboardQuery(choice)).data;

export const maniaKeyLeaderboardQuery = ({ keys, page, country }: ManiaKeyLeaderboardChoice) =>
  queryOptions({
    queryKey: ["leaderboard", "mania", { keys, page, country }],
    queryFn: () => fetchManiaKeyLeaderboard({ keys, page, country }),
  });

export const useManiaKeyLeaderboard = (choice: ManiaKeyLeaderboardChoice) =>
  useSuspenseQuery(maniaKeyLeaderboardQuery(choice)).data;

/** The first page of the leaderboard, which is there already when somebody goes on to it. */
export const topPlayersQuery = (choice: ModeChoice) => leaderboardQuery({ ...choice, sort: "pp", page: 1 });

export const useTopPlayers = (choice: ModeChoice) => useSuspenseQuery(topPlayersQuery(choice)).data;

export const countriesQuery = queryOptions({
  queryKey: ["leaderboard", "countries"],
  queryFn: fetchCountries,
  staleTime: Infinity,
});

export const useCountries = () => useSuspenseQuery(countriesQuery).data;
