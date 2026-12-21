import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import { addressIn } from "#/domain/languages";
import { chooseMode, type ModeChoice } from "#/domain/modes";
import { logoUrl, socialTags } from "#/domain/socialTags";
import { Home } from "#/pages/Home/Home";
import { activityQuery, homepageQuery, onlineCountQuery } from "#/queries/homepage";
import { topPlayersQuery } from "#/queries/leaderboard";
import { load, startLoading } from "#/queries/load";
import { connectToCovers } from "./-connectToCovers";
import { languageLinks } from "./-languageLinks";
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
    startLoading(queryClient, topPlayersQuery(toChoice(deps)));
    await load(queryClient, homepageQuery);
  },
  head: ({ match }) => {
    const { t, language } = match.context.i18n;
    const title = t("Relax and Autopilot private server");
    const description = t("The home of relaxed gameplay");
    return {
      meta: [
        pageTitle(title),
        ...socialTags({ title, description, image: logoUrl, path: addressIn("/", language) }),
      ],
      // The mode is only that of the recent plays and the best players below.
      links: [connectToCovers, ...languageLinks("/", language)],
    };
  },
  component: HomeRoute,
});

function HomeRoute() {
  return <Home activity={toChoice(useLiveAddress(searchSchema).search)} />;
}
