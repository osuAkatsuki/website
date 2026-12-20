import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { fetchMatch, type Match } from "#/api/matches";
import { isOver, mergeEvents, newsStart } from "#/domain/matches";

const pollInterval = 5000;

interface KnownMatch extends Match {
  /** Whether nothing about it can change anymore. */
  over: boolean;
}

const matchKey = (id: number) => ["match", id] as const;

/** Loads the newest events at first, and then only what's new. */
export const matchQuery = (id: number) =>
  queryOptions({
    queryKey: matchKey(id),
    queryFn: async ({ client, queryKey }): Promise<KnownMatch> => {
      const knownEvents = () => client.getQueryData<KnownMatch>(queryKey)?.events ?? [];
      const known = knownEvents();
      const match = await fetchMatch(id, known.length > 0 ? { after: newsStart(known) } : {});
      // Older ones could have been loaded in the meantime.
      const events = mergeEvents(knownEvents(), match.events);
      return { ...match, events, over: isOver(match, known.at(-1), events.at(-1)) };
    },
  });

/** Returns a match, and keeps it up to date while it's played. */
export const useMatch = (id: number) =>
  useSuspenseQuery({
    ...matchQuery(id),
    refetchInterval: ({ state: { data } }) => (data?.over ? false : pollInterval),
  }).data;

/** Adds the events before one that's known already. */
export const useLoadOlderEvents = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (firstEventId: number) => fetchMatch(id, { before: firstEventId }),
    onSuccess: ({ events }) => {
      queryClient.setQueryData<KnownMatch>(
        matchKey(id),
        (match) => match && { ...match, events: mergeEvents(match.events, events) },
      );
    },
  });
};
