import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { SessionUser } from "#/api/session";
import { chooseMode } from "#/domain/modes";
import { ClanLeaderboard } from "#/pages/ClanLeaderboard/ClanLeaderboard";
import { clansByFirstPlacesQuery, clansByPerformanceQuery } from "#/queries/clans";
import { load, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { modeParam, oneOfParam, pageParam, variantParam } from "./-searchParams";

const searchSchema = z.object({
  mode: modeParam,
  rx: variantParam,
  sort: oneOfParam(["1s", "pp"]),
  p: pageParam,
});

/** Without a mode in the address, players see their favourite one. */
const toChoice = (search: z.infer<typeof searchSchema>, user: SessionUser | null) => ({
  sort: search.sort ?? "1s",
  choice: {
    ...chooseMode({ mode: search.mode, variant: search.rx }, user?.favourite_mode),
    page: search.p ?? 1,
  },
});

export const Route = createFileRoute("/clans/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    const { sort, choice } = toChoice(deps, await load(queryClient, sessionQuery));
    if (sort === "1s") startLoading(queryClient, clansByFirstPlacesQuery(choice));
    else startLoading(queryClient, clansByPerformanceQuery(choice));
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("Clans"))],
  }),
  component: ClansRoute,
});

function ClansRoute() {
  return <ClanLeaderboard {...toChoice(useLiveAddress(searchSchema).search, useSession())} />;
}
