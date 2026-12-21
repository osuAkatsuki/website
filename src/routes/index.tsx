import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { chooseMode, type ModeChoice } from "#/domain/modes";
import { Home } from "#/pages/Home/Home";
import { activityQuery, homepageQuery, onlineCountQuery } from "#/queries/homepage";
import { load, startLoading } from "#/queries/load";
import { canonicalLink } from "./-canonical";
import { connectToCovers } from "./-connectToCovers";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { modeParam, variantParam } from "./-searchParams";

const searchSchema = z.object({ mode: modeParam, rx: variantParam });

const toChoice = ({ mode, rx }: z.infer<typeof searchSchema>): ModeChoice =>
  chooseMode({ mode, variant: rx });

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    startLoading(queryClient, onlineCountQuery);
    startLoading(queryClient, activityQuery(toChoice(deps)));
    await load(queryClient, homepageQuery);
  },
  head: ({ match }) => ({
    meta: [pageTitle(match.context.i18n.t("osu! Relax and Autopilot private server"))],
    // The mode is only that of the recent plays below.
    links: [connectToCovers, canonicalLink("/")],
  }),
  component: HomeRoute,
});

function HomeRoute() {
  return <Home activity={toChoice(useLiveAddress(searchSchema).search)} />;
}
