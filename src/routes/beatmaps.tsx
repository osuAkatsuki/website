import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/mini";
import type { BeatmapSearchChoice } from "#/api/beatmapSearch";
import type { SessionUser } from "#/api/session";
import { addressIn } from "#/domain/languages";
import {
  longestLength,
  mostBpm,
  mostPp,
  mostStars,
  mostTags,
  type Range,
  searchedModsOf,
} from "#/domain/searches";
import { chooseMode } from "#/domain/modes";
import { modFilterOf, parseModFilter } from "#/domain/mods";
import { logoUrl, socialTags } from "#/domain/socialTags";
import { sortsOf } from "#/pages/BeatmapSearch/address";
import { BeatmapSearch } from "#/pages/BeatmapSearch/BeatmapSearch";
import { beatmapSearchQuery } from "#/queries/beatmapSearch";
import { beatmapTagsQuery } from "#/queries/beatmapTags";
import { load, startLoading } from "#/queries/load";
import { sessionQuery, useSession } from "#/queries/session";
import { connectToCovers } from "./-connectToCovers";
import { languageLinks } from "./-languageLinks";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import {
  bpmParam,
  flagParam,
  lengthParam,
  modeParam,
  modsParam,
  oneOfParam,
  pageParam,
  ppParam,
  searchedKeysParam,
  searchTextParam,
  starsParam,
  tagsParam,
  variantParam,
} from "./-searchParams";

const searchSchema = z.object({
  q: searchTextParam,
  mode: modeParam,
  rx: variantParam,
  /** Without it, they're ranked. */
  status: oneOfParam(["loved"]),
  /** Only what has another status on osu! */
  only: oneOfParam(["akatsuki"]),
  mods: modsParam,
  /** Only for mania */
  keys: searchedKeysParam,
  tags: tagsParam,
  minpp: ppParam,
  maxpp: ppParam,
  min: starsParam,
  max: starsParam,
  minlength: lengthParam,
  maxlength: lengthParam,
  minbpm: bpmParam,
  maxbpm: bpmParam,
  unplayed: flagParam,
  sort: oneOfParam(["popular", "pp", "newest", "plays", "match"]),
  p: pageParam,
});

const rangeOf = (min = 0, max: number): Range => ({ min: Math.min(min, max), max });

/** Without a mode in the address, players see their favourite one. */
const toChoice = (search: z.infer<typeof searchSchema>, user: SessionUser | null): BeatmapSearchChoice => {
  const { status = "ranked", sort } = search;
  const isLoved = status === "loved";
  const tags = [
    ...new Set(
      String(search.tags ?? "")
        .split("-")
        .filter(Boolean)
        .map(Number),
    ),
  ].slice(0, mostTags);
  const sorts = sortsOf({ status, tags });
  const chosenMode = chooseMode({ mode: search.mode, variant: search.rx }, user?.favourite_mode);
  return {
    text: search.q ?? "",
    ...chosenMode,
    status,
    onlyAkatsuki: search.only === "akatsuki",
    mods: isLoved
      ? undefined
      : modFilterOf(searchedModsOf(chosenMode.mode), parseModFilter(search.mods ?? "")),
    keys: chosenMode.mode === 3 ? search.keys : undefined,
    pp: isLoved ? rangeOf(0, mostPp) : rangeOf(search.minpp, search.maxpp ?? mostPp),
    stars: rangeOf(search.min, search.max ?? mostStars),
    length: rangeOf(search.minlength, search.maxlength ?? longestLength),
    bpm: rangeOf(search.minbpm, search.maxbpm ?? mostBpm),
    tags,
    onlyNew: search.unplayed !== undefined,
    sort: sort && sorts.includes(sort) ? sort : sorts[0],
    page: search.p ?? 1,
  };
};

export const Route = createFileRoute("/beatmaps")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, deps }) => {
    const choice = toChoice(deps, await load(queryClient, sessionQuery));
    startLoading(queryClient, beatmapSearchQuery(choice));
    startLoading(queryClient, beatmapTagsQuery(choice.mode));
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
