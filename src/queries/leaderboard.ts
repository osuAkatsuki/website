import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchCountries, fetchLeaderboard, type LeaderboardChoice } from "#/api/leaderboard";

export const leaderboardQuery = (choice: LeaderboardChoice) =>
  queryOptions({ queryKey: ["leaderboard", choice], queryFn: () => fetchLeaderboard(choice) });

export const useLeaderboard = (choice: LeaderboardChoice) => useSuspenseQuery(leaderboardQuery(choice)).data;

export const countriesQuery = queryOptions({
  queryKey: ["leaderboard", "countries"],
  queryFn: fetchCountries,
  staleTime: Infinity,
});

export const useCountries = () => useSuspenseQuery(countriesQuery).data;
