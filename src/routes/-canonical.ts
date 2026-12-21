import { websiteUrl } from "#/domain/urls";

/**
 * For the `links` in a page's `head`: the address that search engines show for it, such as "/u/1000" for every mode of
 * that profile. It leaves out what only changes how the page shows the same thing.
 */
export const canonicalLink = (path: string) => ({ rel: "canonical", href: websiteUrl + path });
