import type { LinkProps } from "@tanstack/react-router";
import type { BeatmapSearchChoice } from "#/api/beatmapSearch";
import { mostStars } from "#/domain/searches";

/** Returns where a search is, without what's the same as if it weren't there. */
export const addressOf = ({ text, mode, onlyAkatsuki, status, stars, sort, page }: BeatmapSearchChoice) =>
  ({
    to: "/beatmaps",
    search: {
      q: text || undefined,
      // Players have a favourite one, so it always has to be there.
      mode,
      from: onlyAkatsuki ? undefined : "all",
      status,
      min: stars.min || undefined,
      max: stars.max < mostStars ? stars.max : undefined,
      sort: sort === "newest" ? undefined : sort,
      p: page > 1 ? page : undefined,
    },
  }) satisfies LinkProps;

/** Returns where the search is with something changed, which starts on the first page again. */
export const addressWith = (choice: BeatmapSearchChoice, change: Partial<BeatmapSearchChoice>) =>
  addressOf({ ...choice, page: 1, ...change });
