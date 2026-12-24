import type { LinkProps } from "@tanstack/react-router";
import type { BeatmapSearchChoice } from "#/api/beatmapSearch";
import { modFilterText } from "#/domain/mods";
import { longestLength, mostBpm, mostPp, mostStars } from "#/domain/searches";

type Sort = BeatmapSearchChoice["sort"];
type Found = Pick<BeatmapSearchChoice, "status" | "tags">;

/** What a search can be sorted by. The first one is what it's sorted by without a choice. */
export const sortsOf = ({ status, tags }: Found): readonly [Sort, ...Sort[]] => {
  // Loved beatmaps have no pp to sort by.
  const sorts =
    status === "ranked" ? (["popular", "pp", "newest", "plays"] as const) : (["newest", "plays"] as const);
  return tags.length > 0 ? ["match", ...sorts] : sorts;
};

/** Returns where a search is, without what's the same as if it weren't there. */
export const addressOf = (choice: BeatmapSearchChoice) =>
  ({
    to: "/beatmaps",
    search: {
      q: choice.text || undefined,
      // Players have a favourite one, so it always has to be there.
      mode: choice.mode,
      rx: choice.variant || undefined,
      status: choice.status === "loved" ? "loved" : undefined,
      only: choice.onlyAkatsuki ? "akatsuki" : undefined,
      mods: choice.mods && modFilterText(choice.mods),
      keys: choice.keys,
      tags: choice.tags.length > 1 ? choice.tags.join("-") : choice.tags[0],
      minpp: choice.pp.min || undefined,
      maxpp: choice.pp.max < mostPp ? choice.pp.max : undefined,
      min: choice.stars.min || undefined,
      max: choice.stars.max < mostStars ? choice.stars.max : undefined,
      minlength: choice.length.min || undefined,
      maxlength: choice.length.max < longestLength ? choice.length.max : undefined,
      minbpm: choice.bpm.min || undefined,
      maxbpm: choice.bpm.max < mostBpm ? choice.bpm.max : undefined,
      unplayed: choice.onlyNew ? 1 : undefined,
      sort: choice.sort === sortsOf(choice)[0] ? undefined : choice.sort,
      p: choice.page > 1 ? choice.page : undefined,
    },
  }) satisfies LinkProps;

/**
 * Returns where the search is with something changed, which starts on the first page again. What it's sorted by stays, if
 * somebody chose that and it's still possible.
 */
export const addressWith = (choice: BeatmapSearchChoice, change: Partial<BeatmapSearchChoice>) => {
  const changed = { ...choice, page: 1, ...change };
  const sorts = sortsOf(changed);
  const wasChosen = change.sort !== undefined || choice.sort !== sortsOf(choice)[0];
  return addressOf({ ...changed, sort: wasChosen && sorts.includes(changed.sort) ? changed.sort : sorts[0] });
};
