import { sitemapNamespace, websiteUrl } from "./urls";

/** The most pages that one sitemap may list. */
export const sitemapLimit = 50_000;

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

const escaped = (text: string) => text.replaceAll(/[&<>"']/g, (character) => entities[character] ?? "");

/**
 * Returns the sitemap that tells search engines about pages of this website, by their paths, such as "/u/1000". It fails
 * if there are more than a sitemap may list.
 */
export const sitemapOf = (paths: readonly string[]): string => {
  if (paths.length > sitemapLimit) {
    throw new Error(`A sitemap can list ${sitemapLimit} pages, and this one has ${paths.length}.`);
  }
  const urls = paths.map((path) => `<url><loc>${escaped(websiteUrl + path)}</loc></url>\n`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${sitemapNamespace}">\n${urls.join("")}</urlset>\n`;
};
