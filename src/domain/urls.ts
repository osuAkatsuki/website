// Every address outside of this website. Those of our own pages are written out where they're used.

/** The address of the website itself, for links that are followed from elsewhere. */
export const websiteUrl = "https://akatsuki.gg";

/**
 * Returns where a link in a text leads on this website, such as "/doc/tos" for "https://akatsuki.gg/doc/tos". It's
 * undefined for other websites, and for what other programs answer here, such as replays.
 */
export const ownPage = (address: string): string | undefined => {
  const path = address.replace(/^https:\/\/(www\.)?akatsuki\.gg(?=[/?]|$)/i, "") || "/";
  const isPage = /^(\/(?!\/)|\?)/.test(path) && !/^\/(discord$|api\/|static\/|web\/replays\/|d\/)/.test(path);
  return isPage ? path : undefined;
};

/** Returns the address of a player's avatar. */
export const avatarUrl = (playerId: number): string => `https://a.akatsuki.gg/${playerId}`;

/** Where we keep the account that stands for visitors who aren't logged in. */
export const guestAvatarUrl = avatarUrl(999);

/** Returns the address of the picture that a supporter has on top of their profile. */
export const profileBackgroundUrl = (file: string, changedAt: number): string =>
  `https://a.akatsuki.gg/profile-backgrounds/${encodeURIComponent(file)}?v=${changedAt}`;

export const medalUrl = (icon: string): string => `https://assets.ppy.sh/medals/client/${icon}.png`;

/** Returns where a score's replay can be downloaded. */
export const replayUrl = (scoreId: string): string => `/web/replays/${scoreId}`;

/** Returns the address of a beatmapset's picture. Cards are smaller, and those for lists are the smallest. */
export const coverUrl = (beatmapsetId: number, size: "cover" | "card" | "list" = "cover") =>
  `https://assets.ppy.sh/beatmaps/${beatmapsetId}/covers/${size}.jpg` as const;

/** Returns the address of a part of a beatmapset's music. */
export const previewUrl = (beatmapsetId: number): string => `https://b.ppy.sh/preview/${beatmapsetId}.mp3`;

/** Returns where a beatmapset can be downloaded. */
export const beatmapsetUrl = (beatmapsetId: number): string =>
  `https://beatmaps.akatsuki.gg/api/d/${beatmapsetId}`;

/** Where the game's server says who is online. */
export const gameServerUrl = "https://c.akatsuki.gg/api/v1";

export const patcherUrl = "https://air_conditioning.akatsuki.gg/loader";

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

export const fontAwesomeUrl = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.1.1/css/all.min.css";

export const googleFontsUrl = "https://fonts.googleapis.com";
export const googleFontFilesUrl = "https://fonts.gstatic.com";
