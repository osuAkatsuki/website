import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { fetchBeatmapTags } from "#/api/beatmapTags";
import type { Mode } from "#/domain/modes";

export const beatmapTagsQuery = (mode: Mode) =>
  queryOptions({ queryKey: ["beatmap tags", mode], queryFn: () => fetchBeatmapTags(mode) });

export const useBeatmapTags = (mode: Mode) => useSuspenseQuery(beatmapTagsQuery(mode)).data;
