// Every address outside of this website. Those of our own pages are written out where they're used.

/** The address of the website itself, for links that are followed from elsewhere. */
export const websiteUrl = "https://akatsuki.gg";

const ownOrigins = new Set([websiteUrl, "https://www.akatsuki.gg"]);

/** What other programs answer on this website, such as replays. The browser loads them itself. */
const notPages = /^\/(discord$|api\/|static\/|web\/replays\/|d\/)/;

/**
 * Returns the page of this website that a link in a text or in HTML leads to, such as /doc/tos for
 * "https://akatsuki.gg/doc/tos". `from` is the path of the page that shows the link, for links such as "?p=2".
 * The browser's own parser reads the address, so this finds what clicking the link would open. It's undefined for
 * other websites, for what other programs answer here, for links within the same page, and for addresses with a
 * language, such as "?lang=en": the website gets its language when it loads, so the browser loads it again.
 */
export const ownPage = (address: string, from: string): URL | undefined => {
  if (address.startsWith("#")) return undefined;
  const url = parsed(address, new URL(from, websiteUrl));
  if (!url || !ownOrigins.has(url.origin) || notPages.test(url.pathname)) return undefined;
  if (url.searchParams.has("lang")) return undefined;
  // The router would read a path such as "//example.com" as the address of another website.
  if (url.pathname.startsWith("//")) return undefined;
  return url;
};

/** Returns undefined for an address that the browser couldn't open either, such as "https://exa mple.com". */
const parsed = (address: string, base: URL): URL | undefined => {
  try {
    return new URL(address, base);
  } catch {
    return undefined;
  }
};

const avatarsUrl = "https://a.akatsuki.gg";

/** Returns the address of a player's avatar, at most 256 pixels wide. A new one shows up right away. */
export const avatarUrl = (playerId: number): string => `${avatarsUrl}/256/${playerId}`;

/**
 * Returns the address of a player's avatar for lists, at most 136 pixels wide. Browsers keep it, so a new one shows up
 * after up to 5 minutes.
 */
export const smallAvatarUrl = (playerId: number): string => `${avatarsUrl}/136/${playerId}`;

/** Returns the address of a player's avatar as it was stored, for other websites, which may not know WebP. */
export const originalAvatarUrl = (playerId: number): string => `${avatarsUrl}/${playerId}`;

/** Where we keep the account that stands for visitors who aren't logged in. */
export const guestAvatarUrl = avatarUrl(999);

/** Returns the address of the picture that a supporter has on top of their profile. */
export const profileBackgroundUrl = (file: string, changedAt: number): string =>
  `${avatarsUrl}/profile-backgrounds/${encodeURIComponent(file)}?v=${changedAt}`;

/** Where osu! keeps the pictures of beatmapsets and medals. */
export const osuAssetsUrl = "https://assets.ppy.sh";

export const medalUrl = (icon: string): string => `${osuAssetsUrl}/medals/client/${icon}.png`;

/** Returns where a score's replay can be downloaded. */
export const replayUrl = (scoreId: string): string => `/web/replays/${scoreId}`;

/** Returns the address of a beatmapset's picture. Cards are smaller, and those for lists are the smallest.
 * `cover@2x` is twice as big, for what is as wide as the page. */
export const coverUrl = (beatmapsetId: number, size: "cover" | "cover@2x" | "card" | "list" = "cover") =>
  `${osuAssetsUrl}/beatmaps/${beatmapsetId}/covers/${size}.jpg` as const;

/** Returns the address of a part of a beatmapset's music. */
export const previewUrl = (beatmapsetId: number): string => `https://b.ppy.sh/preview/${beatmapsetId}.mp3`;

/** Returns where a beatmapset can be downloaded. */
export const beatmapsetUrl = (beatmapsetId: number): string =>
  `https://beatmaps.akatsuki.gg/api/d/${beatmapsetId}`;

/** Returns what makes the game download a beatmapset by itself, which it calls osu!direct. */
export const osuDirectUrl = (beatmapsetId: number): string => `osu://dl/${beatmapsetId}`;

/** Returns the page of a beatmap on osu!'s own website, with the same difficulty chosen. */
export const osuBeatmapUrl = (beatmapId: number): string => `https://osu.ppy.sh/beatmaps/${beatmapId}`;

/** Where browsers reach the game's server, which says who is online. */
export const gameServerUrl = "https://c.akatsuki.gg";

export const patcherUrl = "https://air_conditioning.akatsuki.gg/loader";

/** Our page about it, whole, for opening it on another device. */
export const patcherPageUrl = "https://akatsuki.gg/patcher";

const adminPages = { overview: "100", player: "103", username: "104", clan: "141" } as const;

/** Returns the address of a page of the admin panel, for the player or the clan with an ID. */
export const adminPanelUrl = (page: keyof typeof adminPages, id?: number): string =>
  `https://old.akatsuki.gg/index.php?p=${adminPages[page]}${id === undefined ? "" : `&id=${id}`}`;

export const youtubeUrl = "https://www.youtube.com/channel/UCjf8Fx_BlUr-htEy6hficcQ";
export const githubUrl = "https://github.com/osuakatsuki";

/** Where payments are made. */
export const paypalUrl = "https://www.paypal.com/cgi-bin/webscr";

export const bbcodeHelpUrl = "https://osu.ppy.sh/wiki/en/BBCode";

/** The icons that badges can have. */
export const iconListUrl = "https://semantic-ui.com/elements/icon.html";

/** Returns the profile of an account on a website that players can link. */
export const linkedProfileUrl = {
  discord: (id: string): string => `https://discord.com/users/${id}`,
  twitch: (username: string): string => `https://www.twitch.tv/${username}`,
  osu: (id: string): string => `https://osu.ppy.sh/users/${id}`,
} as const;

export const osuAvatarUrl = (osuId: string): string => `https://a.ppy.sh/${osuId}`;

export const captchaScriptUrl = "https://www.google.com/recaptcha/api.js?render=explicit";

export const googleFontsUrl = "https://fonts.googleapis.com";
export const googleFontFilesUrl = "https://fonts.gstatic.com";

/** What a sitemap says that it is. It's the name of its format, which nobody loads. */
export const sitemapNamespace = "http://www.sitemaps.org/schemas/sitemap/0.9";
