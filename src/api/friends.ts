import { z } from "zod/mini";
import { type Friendship, friendshipOf } from "#/domain/friendship";
import { avatarUrls } from "./avatarUrls";
import { get, send } from "./client";

const player = z.object({
  id: z.number(),
  username: z.string(),
  country: z.string(),
  avatar_urls: avatarUrls,
});

export interface ListedPlayer extends z.infer<typeof player> {
  friendship: Friendship;
}

/** Player cards are in rows of one to four (`src/styles/player-cards.css`), which a full page fills. */
export const friendsPerPage = 24;

const listOptions = (page: number) => ({ p: page, l: friendsPerPage, sort: "username,asc" });

/** Returns the friends of whoever is logged in. */
export const fetchFriends = async (page: number): Promise<ListedPlayer[]> => {
  const friend = z.extend(player, { is_mutual: z.boolean() });
  const { friends } = await get(
    "/friends",
    listOptions(page),
    z.object({ friends: z.nullable(z.array(friend)) }),
  );
  return (friends ?? []).map(({ is_mutual: mutual, ...found }) => ({
    ...found,
    friendship: friendshipOf({ friend: true, mutual }),
  }));
};

/** Returns who has the player who is logged in as a friend, without those who are friends of theirs too. */
export const fetchFollowers = async (page: number): Promise<ListedPlayer[]> => {
  const { followers } = await get(
    "/followers",
    listOptions(page),
    z.object({ followers: z.nullable(z.array(player)) }),
  );
  return (followers ?? []).map((found) => ({ ...found, friendship: "none" }));
};

const state = z.object({ friend: z.boolean(), mutual: z.boolean() });

/** Returns whether a player is a friend of whoever is logged in. */
export const fetchFriendship = async (playerId: number): Promise<Friendship> =>
  friendshipOf(await get("/friends/with", { id: playerId }, state));

export const addFriend = async (playerId: number): Promise<Friendship> =>
  friendshipOf(await send("/friends/add", { user: playerId }, state));

export const removeFriend = async (playerId: number): Promise<Friendship> =>
  friendshipOf(await send("/friends/del", { user: playerId }, state));
