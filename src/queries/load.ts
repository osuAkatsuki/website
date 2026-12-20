import type {
  InfiniteData,
  InfiniteQueryExecuteOptions,
  QueryClient,
  QueryExecuteOptions,
  QueryKey,
} from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import { Refusal } from "#/domain/refusal";

/**
 * Loads what a page needs before it's shown, unless it was loaded already and nothing has changed it since. The page reads
 * it with the query.
 */
export const load = <TData, TKey extends QueryKey>(
  queryClient: QueryClient,
  query: QueryExecuteOptions<TData, Error, TData, TData, TKey>,
): Promise<TData> => queryClient.query({ ...query, staleTime: Infinity });

/**
 * Like `load`, but asks even if it was loaded already. It's for what a form starts with, because saving the form would
 * undo what was changed on another device since.
 */
export const loadNewest = <TData, TKey extends QueryKey>(
  queryClient: QueryClient,
  query: QueryExecuteOptions<TData, Error, TData, TData, TKey>,
): Promise<TData> => queryClient.query({ ...query, staleTime: 0 });

/** Like `load`, but for the first page of a list that can get longer. */
const loadFirstPage = <TPage, TKey extends QueryKey, TPageParam>(
  queryClient: QueryClient,
  query: InfiniteQueryExecuteOptions<TPage, Error, InfiniteData<TPage>, TKey, TPageParam>,
): Promise<InfiniteData<TPage, TPageParam>> => queryClient.infiniteQuery({ ...query, staleTime: Infinity });

/** Starts loading what a page shows later, in a `Loading`. If it fails, the query remembers that. */
export const startLoading = <TData, TKey extends QueryKey>(
  queryClient: QueryClient,
  query: QueryExecuteOptions<TData, Error, TData, TData, TKey>,
): void => {
  load(queryClient, query).catch(() => undefined);
};

/** Like `startLoading`, but for the first page of a list that can get longer. */
export const startLoadingList = <TPage, TKey extends QueryKey, TPageParam>(
  queryClient: QueryClient,
  query: InfiniteQueryExecuteOptions<TPage, Error, InfiniteData<TPage>, TKey, TPageParam>,
): void => {
  loadFirstPage(queryClient, query).catch(() => undefined);
};

/** Like `load`, but shows the route's `notFoundComponent` if the API says that there's no such thing. */
export const loadOrNotFound: typeof load = async (queryClient, query) => {
  try {
    return await load(queryClient, query);
  } catch (error) {
    if (error instanceof Refusal && error.status === 404) throw notFound();
    throw error;
  }
};
