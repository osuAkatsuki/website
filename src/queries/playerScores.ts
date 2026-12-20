import {
  infiniteQueryOptions,
  useMutation,
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";
import {
  beatmapsPerPage,
  fetchMostPlayed,
  fetchPlayerScores,
  type PlaysChoice,
  type ScoreList,
  scoresPerPage,
  setPinned,
} from "#/api/playerScores";
import { profileKey } from "./profile";

/** Something can move to the next page while somebody reads the one before. */
const withoutDuplicates = <T>(items: readonly T[], idOf: (item: T) => string | number): T[] => [
  ...new Map(items.map((item) => [idOf(item), item])).values(),
];

const scoresKey = (playerId: number) => [...profileKey(playerId), "scores"];

export const scoresQuery = (list: ScoreList, choice: PlaysChoice) =>
  infiniteQueryOptions({
    queryKey: [...scoresKey(choice.playerId), list, choice],
    queryFn: ({ pageParam }) => fetchPlayerScores(list, choice, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ scores }, _, page) => (scores.length === scoresPerPage ? page + 1 : undefined),
  });

/** Returns the loaded scores of a list, and how to load more. */
export const useScores = (list: ScoreList, choice: PlaysChoice) => {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useSuspenseInfiniteQuery(
    scoresQuery(list, choice),
  );
  return {
    scores: withoutDuplicates(
      data.pages.flatMap(({ scores }) => scores),
      ({ id }) => id,
    ),
    total: data.pages[0]?.total,
    hasMore: hasNextPage,
    isLoadingMore: isFetchingNextPage,
    loadMore: () => fetchNextPage({ throwOnError: true }),
  };
};

export const mostPlayedQuery = (choice: PlaysChoice) =>
  infiniteQueryOptions({
    queryKey: [...profileKey(choice.playerId), "most played", choice],
    queryFn: ({ pageParam }) => fetchMostPlayed(choice, pageParam),
    initialPageParam: 1,
    getNextPageParam: (beatmaps, _, page) => (beatmaps.length === beatmapsPerPage ? page + 1 : undefined),
  });

/** Returns the loaded beatmaps, and how to load more. */
export const useMostPlayed = (choice: PlaysChoice) => {
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useSuspenseInfiniteQuery(
    mostPlayedQuery(choice),
  );
  return {
    played: withoutDuplicates(data.pages.flat(), ({ beatmap }) => beatmap.beatmap_id),
    hasMore: hasNextPage,
    isLoadingMore: isFetchingNextPage,
    loadMore: () => fetchNextPage({ throwOnError: true }),
  };
};

/** Pins or unpins a score of who is logged in. All lists of scores say which are pinned. */
export const usePinScore = ({ playerId, variant }: PlaysChoice) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, pinned }: { id: string; pinned: boolean }) => setPinned(id, variant, pinned),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: scoresKey(playerId) }),
  });
};
