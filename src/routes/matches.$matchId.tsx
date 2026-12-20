import { createFileRoute, notFound } from "@tanstack/react-router";
import { NotFoundPage } from "#/components/NotFoundPage";
import { parseId } from "#/domain/ids";
import { Match } from "#/pages/Match/Match";
import { loadOrNotFound } from "#/queries/load";
import { matchQuery } from "#/queries/matches";
import { pageTitle } from "./-pageTitle";
import { connectToCovers } from "./-connectToCovers";

export const Route = createFileRoute("/matches/$matchId")({
  loader: async ({ context: { queryClient }, params }) => {
    const id = parseId(params.matchId);
    if (!id) throw notFound();
    const { name } = await loadOrNotFound(queryClient, matchQuery(id));
    return { name };
  },
  head: ({ match, loaderData }) => {
    const title = match.status === "notFound" ? match.context.i18n.t("Match not found.") : loaderData?.name;
    return {
      meta: title ? [pageTitle(title)] : [],
      links: [connectToCovers],
    };
  },
  component: MatchRoute,
  notFoundComponent: () => <NotFoundPage what="match" />,
});

function MatchRoute() {
  return <Match id={Number(Route.useParams().matchId)} />;
}
