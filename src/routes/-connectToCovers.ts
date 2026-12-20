import { osuAssetsUrl } from "#/domain/urls";

/**
 * For pages that show covers of beatmapsets: the browser connects to where they are while it reads the page, so that
 * the first cover doesn't wait for that. Other pages leave it out, because a connection that isn't used costs a little.
 */
export const connectToCovers = { rel: "preconnect", href: osuAssetsUrl };
