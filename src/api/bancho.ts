import { z } from "zod/mini";
import { gameServerOrigin } from "./environment";

/** In milliseconds. Pages wait for the answer, and can do without it. */
const timeout = 1000;

/** Returns what only bancho-service knows, or null if it doesn't say it in time. */
const ask = async <T>(path: string, result: z.ZodMiniType<T>): Promise<T | null> => {
  try {
    const response = await fetch(`${gameServerOrigin()}/api/v1/${path}`, {
      signal: AbortSignal.timeout(timeout),
    });
    return z.object({ result }).parse(await response.json()).result;
  } catch {
    return null;
  }
};

/** Returns how many players are in the game, or null if we don't know. */
export const fetchOnlineCount = () => ask("onlineUsers", z.number());

/** Returns if a player is in the game, or null if we don't know. */
export const fetchIsOnline = (playerId: number) => ask(`isOnline?id=${playerId}`, z.boolean());
