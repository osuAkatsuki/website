import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { BeatmapSearchChoice } from "#/api/beatmapSearch";
import type { SessionUser } from "#/api/session";
import { addressIn } from "#/domain/languages";
import { mostStars } from "#/domain/searches";
import { logoUrl, socialTags } from "#/domain/socialTags";
import { BeatmapSearch } from "#/pages/BeatmapSearch/BeatmapSearch";
import { beatmapSearchQuery } from "#/queries/beatmapSearch";
import { load, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { connectToCovers } from "./-connectToCovers";
import { languageLinks } from "./-languageLinks";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { modeParam, oneOfParam, pageParam, searchTextParam, starsParam } from "./-searchParams";

const searchSchema = z.object({
  q: searchTextParam,
  mode: modeParam,
  /** Without it, it's only what has another status on osu!. */
  from: oneOfParam(["all"]),
  status: oneOfParam(["ranked", "loved"]),
  min: starsParam,
  max: starsParam,
  /** Without it, the newest come first. */
  sort: oneOfParam(["plays", "stars"]),
  p: pageParam,
});

/** Without a mode in the address, players see their favourite one. */
const toChoice = (search: z.infer<typeof searchSchema>, user: SessionUser | null): BeatmapSearchChoice => {
  const { min = 0, max = mostStars } = search;
  return {
    text: search.q ?? "",
    mode: search.mode ?? user?.favourite_mode ?? 0,
    onlyAkatsuki: search.from !== "all",
    status: search.status,
    stars: { min: Math.min(min, max), max },
    sort: search.sort ?? "newest",
    page: search.p ?? 1,
  };
};

export const Route = createFileRoute("/beatmaps")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    startLoading(queryClient, beatmapSearchQuery(toChoice(deps, await load(queryClient, sessionQuery))));
  },
  head: ({ match }) => {
    const { t, language } = match.context.i18n;
    const title = t("Beatmaps");
    const description = t("Ranked and loved beatmaps, including many that only count on Akatsuki.");
    return {
      meta: [
        pageTitle(title),
        ...socialTags({ title, description, image: logoUrl, path: addressIn("/beatmaps", language) }),
      ],
      links: [connectToCovers, ...languageLinks("/beatmaps", language)],
    };
  },
  component: BeatmapSearchRoute,
});

function BeatmapSearchRoute() {
  return <BeatmapSearch choice={toChoice(useLiveAddress(searchSchema).search, useSession())} />;
}
