import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchTopPlays, type TopPlaysChoice } from "#/api/topPlays";

export const topPlaysQuery = (choice: TopPlaysChoice) =>
  queryOptions({ queryKey: ["topPlays", choice], queryFn: () => fetchTopPlays(choice) });

export const useTopPlays = (choice: TopPlaysChoice) => useSuspenseQuery(topPlaysQuery(choice)).data;
