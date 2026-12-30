import { z } from "zod/mini";
import { avatarUrls } from "./avatarUrls";
import { get, orNull } from "./client";

const found = z.object({ id: z.number(), username: z.string(), avatar_urls: avatarUrls });

/** Returns players whose names contain a text. */
export const findPlayers = async (name: string) => {
  const { users } = await get("/users/lookup", { name }, z.object({ users: z.nullable(z.array(found)) }));
  return users ?? [];
};

/** Returns the ID of the player with a name, or null if there is none. */
export const findPlayerId = async (name: string) => {
  const player = await orNull(get("/users", { name }, z.object({ id: z.number() })));
  return player?.id ?? null;
};
