import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  addFriend,
  fetchFollowers,
  fetchFriends,
  fetchFriendship,
  type ListedPlayer,
  removeFriend,
} from "#/api/friends";
import type { Friendship } from "#/domain/friendship";
import { profileKey } from "./profile";

const lists = ["friends", "lists"];

export const friendsQuery = (page: number) =>
  queryOptions({ queryKey: [...lists, "friends", page], queryFn: () => fetchFriends(page) });

export const useFriends = (page: number) => useSuspenseQuery(friendsQuery(page)).data;

export const followersQuery = (page: number) =>
  queryOptions({ queryKey: [...lists, "followers", page], queryFn: () => fetchFollowers(page) });

export const useFollowers = (page: number) => useSuspenseQuery(followersQuery(page)).data;

/** Whether a player is a friend of whoever is logged in. */
export const friendshipQuery = (playerId: number) =>
  queryOptions({ queryKey: ["friends", "with", playerId], queryFn: () => fetchFriendship(playerId) });

export const useFriendship = (playerId: number) => useSuspenseQuery(friendshipQuery(playerId)).data;

/** Adds a player to one's friends, or removes them. */
export const useChangeFriendship = (playerId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (current: Friendship) => (current === "none" ? addFriend(playerId) : removeFriend(playerId)),
    onSuccess: (friendship) => {
      queryClient.setQueryData(friendshipQuery(playerId).queryKey, friendship);
      // It says how many followers the player has.
      void queryClient.invalidateQueries({ queryKey: profileKey(playerId), exact: true });
      queryClient.setQueriesData<ListedPlayer[]>({ queryKey: lists }, (players) =>
        players?.map((player) => (player.id === playerId ? { ...player, friendship } : player)),
      );
      // Whoever was removed stays in the list until it's opened again, so that a mistake can be undone.
      return queryClient.invalidateQueries({ queryKey: lists, refetchType: "none" });
    },
  });
};
