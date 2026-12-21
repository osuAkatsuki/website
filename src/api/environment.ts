import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod/mini";
import { gameServerUrl } from "#/domain/urls";

/** What differs between production and a developer's computer. Only the server can read it. */
const environment = z.object({
  /** Where the server reaches akatsuki-api, without a path. */
  API_URL: z.url(),
  /** Where the server reaches profile-history-service, without a path. Browsers find it below the API's address. */
  PROFILE_HISTORY_URL: z.url(),
  /** Where the server reaches bancho-service-rs, without a path. Browsers reach it at its public address. */
  GAME_SERVER_URL: z.url(),
});

let known: z.infer<typeof environment> | undefined;

/** Returns the settings, and fails if one is missing or wrong. */
export const serverSettings = () => (known ??= environment.parse(process.env));

/**
 * Returns how to reach the API, for a path of it: browsers find it on the website itself, and the server asks in the name of its
 * visitor.
 */
export const apiTransport = createIsomorphicFn()
  .server((path: string) => {
    const { API_URL, PROFILE_HISTORY_URL } = serverSettings();
    const headers: Record<string, string> = {};
    const cookie = getRequestHeader("cookie");
    const address = getRequestHeader("x-real-ip");
    if (cookie) headers["cookie"] = cookie;
    if (address) headers["x-real-ip"] = address;
    const origin = path.startsWith("/api/v1/profile-history/") ? PROFILE_HISTORY_URL : API_URL;
    return { origin, headers };
  })
  .client(() => ({ origin: "", headers: {} }));

/** Returns where to reach the game's server, without a path. */
export const gameServerOrigin = createIsomorphicFn()
  .server(() => serverSettings().GAME_SERVER_URL)
  .client(() => gameServerUrl);
