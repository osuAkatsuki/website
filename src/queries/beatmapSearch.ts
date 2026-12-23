import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { type BeatmapSearchChoice, searchBeatmapsets } from "#/api/beatmapSearch";

export const beatmapSearchQuery = (choice: BeatmapSearchChoice) =>
  queryOptions({ queryKey: ["beatmap search", choice], queryFn: () => searchBeatmapsets(choice) });

export const useBeatmapSearch = (choice: BeatmapSearchChoice) =>
  useSuspenseQuery(beatmapSearchQuery(choice)).data;
