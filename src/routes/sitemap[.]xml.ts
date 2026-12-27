import { createFileRoute } from "@tanstack/react-router";
import { fetchClansByFirstPlaces } from "#/api/clans";
import { fetchLeaderboard } from "#/api/leaderboard";
import { defaultLanguage } from "#/domain/languages";
import { isPlayable, type ModeChoice, modes, variants } from "#/domain/modes";
import { defaultSorts } from "#/domain/rankings";
import { sitemapOf } from "#/domain/sitemap";
import { loadDocuments } from "#/i18n/documents";
import { canonicalPathOf } from "#/pages/Leaderboard/ranking";

/** The best players of each leaderboard, whose profiles are listed. It's the most that the API returns at once. */
const playersPerLeaderboard = 500;

/** How long a sitemap is used before the next one is made, in milliseconds. */
const lifetime = 60 * 60 * 1000;
/** How long until it's tried again if making it failed, so that every crawler doesn't ask the API again. */
const retryAfter = 60 * 1000;

/** Each mode of each variant has a leaderboard of players, one of clans and one of plays. */
const playableModes: readonly ModeChoice[] = variants.flatMap((variant) =>
  modes.filter((mode) => isPlayable(mode, variant)).map((mode) => ({ mode, variant })),
);

/**
 * Lists the pages that search engines should know: the homepage, the beatmap search, the leaderboards, the documents,
 * and the profiles and clans at the top of the leaderboards. The other pages show these in other modes or sorts, or are
 * for players.
 */
const makeSitemap = async (): Promise<string> => {
  const [documents, players, clans] = await Promise.all([
    loadDocuments(defaultLanguage),
    Promise.all(
      playableModes.map((choice) =>
        fetchLeaderboard({ ...choice, sort: defaultSorts.players, page: 1 }, playersPerLeaderboard),
      ),
    ),
    Promise.all(playableModes.map((choice) => fetchClansByFirstPlaces({ ...choice, page: 1 }))),
  ]);
  const playerIds = new Set(players.flat().map(({ id }) => id));
  const clanIds = new Set(clans.flat().map(({ clan }) => clan));
  return sitemapOf([
    "/",
    "/beatmaps",
    ...playableModes.flatMap((choice) => [
      canonicalPathOf("players", choice),
      canonicalPathOf("clans", choice),
      canonicalPathOf("plays", choice),
    ]),
    ...documents.map(({ slug }) => `/doc/${slug}`),
    ...Array.from(playerIds, (id) => `/u/${id}`),
    ...Array.from(clanIds, (id) => `/c/${id}`),
  ]);
};

let latest: { sitemap: Promise<string>; until: number } | undefined;

/** Returns the sitemap, which is made again once it's an hour old. */
const currentSitemap = (now: number): Promise<string> => {
  if (latest && now < latest.until) return latest.sitemap;
  const made = { sitemap: makeSitemap(), until: now + lifetime };
  made.sitemap.catch(() => {
    made.until = now + retryAfter;
  });
  latest = made;
  return made.sitemap;
};

/** Tells search engines which pages there are. robots.txt, which nginx serves, says where it is. */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(await currentSitemap(Date.now()), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": `public, max-age=${lifetime / 1000}`,
          },
        }),
    },
  },
});
