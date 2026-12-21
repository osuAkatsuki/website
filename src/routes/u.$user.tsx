import type { QueryClient } from "@tanstack/react-query";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { preload } from "react-dom";
import { z } from "zod/mini";
import type { PlaysChoice } from "#/api/playerScores";
import { type Profile as PlayerProfile, statisticsOf } from "#/api/profile";
import { NotFoundPage } from "#/components/NotFoundPage";
import { countryName, isKnownCountry } from "#/domain/countries";
import { formatNumber, formatPercent } from "#/domain/format";
import { parseId } from "#/domain/ids";
import type { LanguageCode } from "#/domain/languages";
import { chooseMode, type ModeChoice, modeNames, variantNames } from "#/domain/modes";
import { socialTags } from "#/domain/socialTags";
import { avatarUrl } from "#/domain/urls";
import type { I18n } from "#/i18n/I18n";
import { Profile } from "#/pages/Profile/Profile";
import { friendshipQuery } from "#/queries/friends";
import { load, startLoading, startLoadingList } from "#/queries/load";
import { historyQuery, peakRankQuery } from "#/queries/playerHistory";
import { playerIdQuery } from "#/queries/players";
import { mostPlayedQuery, scoresQuery } from "#/queries/playerScores";
import { achievementsQuery, isOnlineQuery, profileQuery, useProfile, userpageQuery } from "#/queries/profile";
import { sessionQuery } from "#/queries/session";
import { canonicalLink } from "./-canonical";
import { useLiveAddress } from "./-liveAddress";
import { pageTitle } from "./-pageTitle";
import { modeParam, variantParam } from "./-searchParams";
import { connectToCovers } from "./-connectToCovers";

const searchSchema = z.object({ mode: modeParam, rx: variantParam });

const toChoice = (
  { mode, rx }: z.infer<typeof searchSchema>,
  { id, favourite_mode }: PlayerProfile,
): PlaysChoice => ({
  playerId: id,
  ...chooseMode({ mode, variant: rx }, favourite_mode),
});

/** Profiles have the player's id in their address. Names lead there, even those that are numbers. */
const loadProfile = async (queryClient: QueryClient, user: string) => {
  const id = parseId(user);
  if (id) {
    // It's the biggest picture on the page, and doesn't need anything else to be there.
    preload(avatarUrl(id), { as: "image" });
    const profile = await load(queryClient, profileQuery(id));
    if (profile) return profile;
  }
  const idOfName = await load(queryClient, playerIdQuery(user));
  if (idOfName === null) throw notFound();
  throw redirect({ to: "/u/$user", params: { user: String(idOfName) }, search: true, replace: true });
};

interface Visit {
  choice: PlaysChoice;
  /** Who is looking at the profile, if they're logged in. */
  viewerId: number | undefined;
  language: LanguageCode;
}

/** Starts loading what shows up on the page after the player themselves. */
const startLoadingParts = (queryClient: QueryClient, { choice, viewerId, language }: Visit) => {
  const { playerId } = choice;
  const isOwn = viewerId === playerId;
  startLoading(queryClient, peakRankQuery(choice));
  startLoading(queryClient, isOnlineQuery(playerId));
  if (viewerId !== undefined && !isOwn) startLoading(queryClient, friendshipQuery(playerId));
  startLoading(queryClient, historyQuery("rank", choice));
  startLoading(queryClient, userpageQuery(playerId));
  startLoadingList(queryClient, scoresQuery("pinned", choice));
  startLoadingList(queryClient, scoresQuery("best", choice));
  startLoadingList(queryClient, mostPlayedQuery(choice));
  startLoadingList(queryClient, scoresQuery("first", choice));
  startLoadingList(queryClient, scoresQuery("recent", choice));
  startLoading(queryClient, achievementsQuery({ ...choice, all: isOwn }, language));
};

export const Route = createFileRoute("/u/$user")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient, i18n }, params, deps, preload: isPreload }) => {
    const [profile, viewer] = await Promise.all([
      loadProfile(queryClient, params.user),
      load(queryClient, sessionQuery),
    ]);
    const { id, username, country } = profile;
    const choice = toChoice(deps, profile);
    // The rest is many requests, and nginx only allows a few at once. So pointing at a link doesn't start them.
    if (!isPreload) startLoadingParts(queryClient, { choice, viewerId: viewer?.id, language: i18n.language });
    const { mode, variant } = choice;
    const { global_leaderboard_rank: rank, pp, accuracy, playcount } = statisticsOf(profile, mode, variant);
    return { id, username, country, shown: { mode, variant, rank, pp, accuracy, playcount } };
  },
  head: ({ match, loaderData }) => {
    const { t } = match.context.i18n;
    return {
      meta: loaderData
        ? [
            pageTitle(t("{{ player }}'s profile", { player: loaderData.username })),
            ...socialTags({
              title: `${loaderData.username}'s profile`,
              description: describe(loaderData, match.context.i18n),
              image: avatarUrl(loaderData.id),
              path: `/u/${loaderData.id}`,
            }),
          ]
        : match.status === "notFound"
          ? [pageTitle(t("User not found"))]
          : [],
      // Without the mode, which only changes the statistics that are shown.
      links: [connectToCovers, ...(loaderData ? [canonicalLink(`/u/${loaderData.id}`)] : [])],
    };
  },
  component: ProfileRoute,
  notFoundComponent: () => <NotFoundPage what="player" />,
});

interface Described {
  username: string;
  country: string;
  /** The statistics that the profile shows, in its mode. */
  shown: ModeChoice & { rank: number | null; pp: number; accuracy: number; playcount: number };
}

/** Returns what search engines show below the profile's title: what it shows first, and where the player is from. */
const describe = ({ username: player, country, shown }: Described, { t, language }: I18n): string => {
  const { rank, pp, accuracy, playcount } = shown;
  const values = {
    player,
    mode: modeNames[shown.mode],
    variant: variantNames[shown.variant],
    pp: formatNumber(pp),
    accuracy: formatPercent(accuracy),
  };
  const statistics =
    rank !== null
      ? t(
          "{{ player }} is #{{ rank }} in {{ mode }} {{ variant }}, with {{ pp }}pp and {{ accuracy }} accuracy.",
          {
            ...values,
            rank: formatNumber(rank),
          },
        )
      : playcount > 0
        ? t("{{ player }} has {{ pp }}pp and {{ accuracy }} accuracy in {{ mode }} {{ variant }}.", values)
        : t("{{ player }} hasn't played {{ mode }} {{ variant }} yet.", values);
  if (!isKnownCountry(country)) return statistics;
  return `${statistics} ${t("A player from {{ country }}.", { country: countryName(country, language) })}`;
};

function ProfileRoute() {
  const profile = useProfile(Route.useLoaderData().id);
  const { search } = useLiveAddress(searchSchema);
  // With a key, nothing of one player stays on the profile of the next.
  return <Profile key={profile.id} profile={profile} choice={toChoice(search, profile)} />;
}
