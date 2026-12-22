import { infiniteQueryOptions, useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { fetchStatusChanges, statusChangesPerPage } from "#/api/statusChanges";
import { withoutDuplicates } from "./pages";
import { profileKey } from "./profile";

export const statusChangesQuery = (playerId: number) =>
  infiniteQueryOptions({
    queryKey: [...profileKey(playerId), "status changes"],
    queryFn: ({ pageParam }) => fetchStatusChanges(playerId, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ changes }, _, page) =>
      changes.length === statusChangesPerPage ? page + 1 : undefined,
  });

/** Returns the loaded changes, how many beatmaps got each status, and how to load more. */
export const useStatusChanges = (playerId: number) => {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useSuspenseInfiniteQuery(
    statusChangesQuery(playerId),
  );
  return {
    changes: withoutDuplicates(
      data.pages.flatMap(({ changes }) => changes),
      ({ beatmapset_id, status }) => `${beatmapset_id} ${status}`,
    ),
    counts: data.pages[0]?.counts ?? [],
    hasMore: hasNextPage,
    isLoadingMore: isFetchingNextPage,
    loadMore: () => fetchNextPage({ throwOnError: true }),
  };
};
