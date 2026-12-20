import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Friends } from "#/pages/Friends/Friends";
import { friendsQuery } from "#/queries/friends";
import { load } from "#/queries/load";
import { requireLogin } from "./-access";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { pageParam } from "./-searchParams";

const searchSchema = z.object({ p: pageParam });

export const Route = createFileRoute("/friends")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  beforeLoad: requireLogin,
  loader: async ({ context: { queryClient }, deps: { p: page = 1 } }) => {
    await load(queryClient, friendsQuery(page));
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Friends"))],
  }),
  component: FriendsRoute,
});

function FriendsRoute() {
  const { p: page = 1 } = useLiveAddress(searchSchema).search;
  return <Friends page={page} />;
}
