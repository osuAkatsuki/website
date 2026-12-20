import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { Beatmapset, BeatmapScoresChoice } from "#/api/beatmaps";
import { NotFoundPage } from "#/components/NotFoundPage";
import { leaderboardOf } from "#/domain/beatmaps";
import { parseId } from "#/domain/ids";
import { socialTags } from "#/domain/socialTags";
import { coverUrl } from "#/domain/urls";
import { Beatmap } from "#/pages/Beatmap/Beatmap";
import { beatmapScoresQuery, beatmapsetQuery, useBeatmapset } from "#/queries/beatmaps";
import { loadOrNotFound, startLoading } from "#/queries/load";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { modeParam, variantParam } from "./-searchParams";
import { connectToCovers } from "./-connectToCovers";

const searchSchema = z.object({ mode: modeParam, rx: variantParam });

const difficultyOf = ({ difficulties }: Beatmapset, beatmapId: number) => {
  const found = difficulties.find((difficulty) => difficulty.beatmap_id === beatmapId);
  if (!found) throw notFound();
  return found;
};

const toScoresChoice = (
  set: Beatmapset,
  beatmapId: number,
  { mode, rx }: z.infer<typeof searchSchema>,
): BeatmapScoresChoice => ({
  beatmapId,
  ...leaderboardOf(difficultyOf(set, beatmapId).mode, { mode, variant: rx }),
});

export const Route = createFileRoute("/b/$beatmapId")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, params, deps }) => {
    const beatmapId = parseId(params.beatmapId);
    if (!beatmapId) throw notFound();
    const set = await loadOrNotFound(queryClient, beatmapsetQuery(queryClient, beatmapId));
    startLoading(queryClient, beatmapScoresQuery(toScoresChoice(set, beatmapId, deps)));
    return { setId: set.id, name: `${set.artist} - ${set.title}`, creator: set.creator };
  },
  head: ({ match, loaderData, params }) => {
    if (match.status === "notFound") {
      return { meta: [pageTitle(match.context.i18n.t("Beatmap not found."))] };
    }
    if (!loaderData) return {};
    const { setId, name, creator } = loaderData;
    return {
      meta: [
        pageTitle(name),
        ...socialTags({
          title: name,
          description: `Beatmap by ${creator}`,
          image: coverUrl(setId),
          path: `/b/${params.beatmapId}`,
        }),
      ],
      links: [connectToCovers],
    };
  },
  component: BeatmapRoute,
  notFoundComponent: () => <NotFoundPage what="beatmap" />,
});

function BeatmapRoute() {
  const { pathname, search } = useLiveAddress(searchSchema);
  const beatmapId = Number(pathname.slice("/b/".length));
  const set = useBeatmapset(beatmapId);
  const scoresChoice = toScoresChoice(set, beatmapId, search);
  return (
    <Beatmap key={set.id} set={set} difficulty={difficultyOf(set, beatmapId)} scoresChoice={scoresChoice} />
  );
}
