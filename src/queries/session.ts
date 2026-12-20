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
 * Returns who is logged in, on pages whose route has `requireLogin` or `requirePermission`. While somebody logs out,
 * it's still who they were until they have left the page.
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

/** Logs in, and returns who it is. */
export const useLogIn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      await logIn(credentials);
      await startOver(queryClient);
      const player = await load(queryClient, sessionQuery);
      if (!player) throw new Error("The browser didn't keep the session.");
      return player;
    },
  });
};

export const useLogOut = () => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: logOut, onSuccess: () => startOver(queryClient) });
};

/** Loads the page again if somebody else logged in, or out, in another tab. What it shows is for who it was before. */
export const useReloadForOtherPlayer = () => {
  const queryClient = useQueryClient();
  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const before = queryClient.getQueryData(sessionQuery.queryKey);
      const now = await queryClient.query(sessionQuery);
      if (now?.id !== before?.id) window.location.reload();
    };
    const listener = () => {
      // Without an answer, everything stays as it is.
      check().catch(() => undefined);
    };
    document.addEventListener("visibilitychange", listener);
    return () => {
      document.removeEventListener("visibilitychange", listener);
    };
  }, [queryClient]);
};
