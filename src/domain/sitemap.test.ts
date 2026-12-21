import { expect, test } from "vitest";
import { sitemapLimit, sitemapOf } from "./sitemap";

test("lists whole addresses, with what XML can't have as it is escaped", () => {
  expect(sitemapOf(["/", "/leaderboard?of=clans&mode=0&rx=1"])).toBe(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      "<url><loc>https://akatsuki.gg/</loc></url>",
      "<url><loc>https://akatsuki.gg/leaderboard?of=clans&amp;mode=0&amp;rx=1</loc></url>",
      "</urlset>",
      "",
    ].join("\n"),
  );
});

test("refuses more pages than search engines read", () => {
  const paths = Array.from({ length: sitemapLimit + 1 }, (_, index) => `/u/${index}`);
  expect(() => sitemapOf(paths)).toThrow("50000");
  expect(() => sitemapOf(paths.slice(1))).not.toThrow();
});
