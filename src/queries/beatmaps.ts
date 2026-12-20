import { type QueryClient, queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  type Beatmapset,
  type BeatmapScoresChoice,
  fetchBeatmapScores,
  fetchBeatmapset,
} from "#/api/beatmaps";

/** Returns the beatmapset of a beatmap, if it was loaded for another one of its difficulties. */
const findLoaded = (queryClient: QueryClient, beatmapId: number) =>
  queryClient
    .getQueriesData<Beatmapset>({ queryKey: ["beatmapset"] })
    .map(([, set]) => set)
    .find((set) => set?.difficulties.some((difficulty) => difficulty.beatmap_id === beatmapId));

export const beatmapsetQuery = (queryClient: QueryClient, beatmapId: number) =>
  queryOptions({
    queryKey: ["beatmapset", beatmapId],
    queryFn: () => fetchBeatmapset(beatmapId),
    initialData: () => findLoaded(queryClient, beatmapId),
  });

export const useBeatmapset = (beatmapId: number) =>
  useSuspenseQuery(beatmapsetQuery(useQueryClient(), beatmapId)).data;

export const beatmapScoresQuery = (choice: BeatmapScoresChoice) =>
  queryOptions({ queryKey: ["beatmapScores", choice], queryFn: () => fetchBeatmapScores(choice) });

export const useBeatmapScores = (choice: BeatmapScoresChoice) =>
  useSuspenseQuery(beatmapScoresQuery(choice)).data;
