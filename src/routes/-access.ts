import type { QueryClient } from "@tanstack/react-query";
import { isNotFound, notFound, redirect } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import type { SessionUser } from "#/api/session";
import { may, type Permission } from "#/domain/privileges";
import { load } from "#/queries/load";
import { sessionQuery } from "#/queries/session";

/** What the router tells `beforeLoad`. */
interface Visit {
  context: { queryClient: QueryClient };
  location: { href: string };
}

/** Why a route isn't shown to a player: it's for guests, or they aren't allowed to see it. */
const obstacles = ["forGuests", "forOthers"] as const;

/** The router knows no other error than `notFound` for this, but would answer it with 404. */
const answerForbidden = createIsomorphicFn()
  .server(() => {
    setResponseStatus(403);
  })
  .client(() => undefined);

const forbidden = (obstacle: (typeof obstacles)[number]) => {
  answerForbidden();
  return notFound({ data: obstacle });
};

/** Returns why a route wasn't shown, or undefined if it's because there's nothing at its address. */
export const obstacleOf = (error: unknown) =>
  isNotFound(error) ? obstacles.find((known) => known === error.data) : undefined;

const loadPlayer = async ({ context: { queryClient }, location }: Visit) => {
  const player = await load(queryClient, sessionQuery);
  if (!player) throw redirect({ to: "/login", search: { redir: location.href } });
  return player;
};

/**
 * For a page that only players can see: `beforeLoad: requireLogin`. Others are sent to the login, which brings them back
 * afterwards. The route's loader finds the player in its context.
 */
export const requireLogin = async (visit: Visit): Promise<{ player: SessionUser }> => ({
  player: await loadPlayer(visit),
});

/**
 * For a page that only some players may see: `beforeLoad: requirePermission("seeFollowers")`. Others are told that it
 * isn't for them.
 */
export const requirePermission =
  (permission: Permission) =>
  async (visit: Visit): Promise<{ player: SessionUser }> => {
    const player = await loadPlayer(visit);
    if (!may(player, permission)) throw forbidden("forOthers");
    return { player };
  };

/** For a page that makes no sense for players, such as the registration. They're told that they're logged in already. */
export const requireGuest = async ({ context: { queryClient } }: Visit): Promise<void> => {
  if (await load(queryClient, sessionQuery)) throw forbidden("forGuests");
};
