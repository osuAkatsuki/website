import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { ApiError } from "#/api/client";
import { Refusal } from "#/domain/refusal";
import { sessionQuery } from "./session";

const onServer = typeof window === "undefined";

/** Makes the cache of one visitor. `onSessionEnded` is called when the API doesn't know the player anymore. */
export const createQueryClient = (onSessionEnded: () => void): QueryClient => {
  const checkSession = async (error: Error) => {
    if (onServer || !(error instanceof Refusal && error.status === 401)) return;
    if (!queryClient.getQueryData(sessionQuery.queryKey)) return;
    const user = await queryClient.query({ ...sessionQuery, staleTime: 0 });
    if (!user) onSessionEnded();
  };
  const onError = (error: Error) => {
    // eslint-disable-next-line no-console -- that's the server's log. Visitors only see that something went wrong.
    if (onServer && error instanceof ApiError) console.error(error.message);
    checkSession(error).catch(() => undefined);
  };
  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Parts that fail are tried once more, by `Loading`. Trying again doesn't change a refusal.
        retry: (failures, error) => failures < 1 && !(error instanceof Refusal) && !onServer,
      },
    },
  });
  return queryClient;
};
