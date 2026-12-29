import { keepPreviousData, queryOptions, skipToken, useMutation, useQuery } from "@tanstack/react-query";
import { findPlayerId, findPlayers } from "#/api/players";

const playerSearchQuery = (name: string) =>
  queryOptions({
    queryKey: ["players", "search", name],
    queryFn: name ? () => findPlayers(name) : skipToken,
    staleTime: 60_000,
  });

/**
 * Returns the players whose names contain a text. Until they're there, it's those for the text before, or undefined if
 * there were none.
 */
export const usePlayerSearch = (name: string) => {
  const { data, isPlaceholderData } = useQuery({
    ...playerSearchQuery(name),
    placeholderData: keepPreviousData,
  });
  const isUnknown = !name || (isPlaceholderData && data.length === 0);
  return isUnknown ? undefined : data;
};

/** The ID that belongs to a name, or null if it's nobody's. */
export const playerIdQuery = (name: string) =>
  queryOptions({ queryKey: ["players", "id", name], queryFn: () => findPlayerId(name) });

/** Looks up the ID that belongs to a name once it's needed, instead of while it's typed. */
export const useFindPlayerId = () => useMutation({ mutationFn: findPlayerId });
