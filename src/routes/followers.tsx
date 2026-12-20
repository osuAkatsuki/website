import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { Followers } from "#/pages/Friends/Followers";
import { followersQuery } from "#/queries/friends";
import { load } from "#/queries/load";
import { requirePermission } from "./-access";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { pageParam } from "./-searchParams";

const searchSchema = z.object({ p: pageParam });

export const Route = createFileRoute("/followers")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  beforeLoad: requirePermission("seeFollowers"),
  loader: async ({ context: { queryClient }, deps: { p: page = 1 } }) => {
    await load(queryClient, followersQuery(page));
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Followers"))],
  }),
  component: FollowersRoute,
});

function FollowersRoute() {
  const { p: page = 1 } = useLiveAddress(searchSchema).search;
  return <Followers page={page} />;
}
