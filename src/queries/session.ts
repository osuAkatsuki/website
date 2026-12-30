import {
  type QueryClient,
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { type Credentials, fetchSession, logIn, logOut, type SessionUser } from "#/api/session";
import { load } from "./load";

export const sessionQuery = queryOptions({ queryKey: ["session"], queryFn: fetchSession });

/** Returns who is logged in, or null. */
export const useSession = () => useSuspenseQuery(sessionQuery).data;

/**
 * Returns who is logged in, on pages whose route, or one above it, has `requireLogin` or `requirePermission`. While
 * somebody logs out, it's still who they were until they have left the page.
 */
export const usePlayer = (): SessionUser => {
  const user = useSession();
  const [player, setPlayer] = useState(user);
  if (user && user !== player) setPlayer(user);
  if (!player) throw new Error("Only players can see this page.");
  return player;
};

/** Forgets what was loaded before, as it was for somebody else, and loads what's on the page again. */
export const startOver = async (queryClient: QueryClient) => {
  queryClient.removeQueries({ type: "inactive" });
  await queryClient.invalidateQueries();
};

/** Tells the other tabs that somebody has logged in or out here. The server has no tabs. */
const otherTabs = typeof window === "undefined" ? undefined : new BroadcastChannel("session");

/** Logs in, and returns who it is. */
export const useLogIn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      await logIn(credentials);
      otherTabs?.postMessage("changed");
      await startOver(queryClient);
      const player = await load(queryClient, sessionQuery);
      if (!player) throw new Error("The browser didn't keep the session.");
      return player;
    },
  });
};

export const useLogOut = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logOut,
    onSuccess: () => {
      otherTabs?.postMessage("changed");
      return startOver(queryClient);
    },
  });
};

/**
 * Loads the page again if somebody else logged in, or out, in another tab. What it shows is for who it was before. Other
 * tabs say so right away. Looking again when somebody comes back also finds what happened in another way.
 */
export const useReloadForOtherPlayer = () => {
  const queryClient = useQueryClient();
  useEffect(() => {
    const check = async () => {
      const before = queryClient.getQueryData(sessionQuery.queryKey);
      const now = await queryClient.query({ ...sessionQuery, staleTime: 0 });
      if (now?.id !== before?.id) window.location.reload();
    };
    const listener = () => {
      // Without an answer, everything stays as it is.
      check().catch(() => undefined);
    };
    const listenerWhenVisible = () => {
      if (document.visibilityState === "visible") listener();
    };
    otherTabs?.addEventListener("message", listener);
    document.addEventListener("visibilitychange", listenerWhenVisible);
    return () => {
      otherTabs?.removeEventListener("message", listener);
      document.removeEventListener("visibilitychange", listenerWhenVisible);
    };
  }, [queryClient]);
};
