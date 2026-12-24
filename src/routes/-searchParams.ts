import { z } from "zod/mini";
import { isKnownCountry } from "#/domain/countries";
import { languages } from "#/domain/languages";
import { rankedKeyCounts } from "#/domain/modes";
import { parseModFilter } from "#/domain/mods";
import { safeRedirect } from "#/domain/redirects";
import {
  longestLength,
  longestSearch,
  modsForPp,
  mostBpm,
  mostPp,
  mostStars,
  searchedKeyCounts,
} from "#/domain/searches";

// Addresses can be typed or outdated, so whatever is wrong counts as missing.
const optional = <T extends z.ZodMiniType>(schema: T) => z.catch(z.optional(schema), undefined);

export const modeParam = optional(z.literal([0, 1, 2, 3]));
export const variantParam = optional(z.literal([0, 1, 2]));
/** How many keys mania beatmaps have, on a leaderboard. */
export const keysParam = optional(z.literal(rankedKeyCounts));
export const idParam = optional(z.int().check(z.positive()));
/** Something that's only there if it's true. */
export const flagParam = optional(z.literal(1));
export const textParam = optional(z.string());
/** What somebody searches for. The router reads 727 as a number. */
export const searchTextParam = optional(
  z.pipe(
    z.union([z.string(), z.number(), z.boolean()]),
    z.transform((text) => String(text).slice(0, longestSearch)),
  ),
);
export const pageParam = optional(z.int().check(z.positive()));
/** One end of a range that's chosen with a slider, which goes up to `most` */
const amountParam = (most: number) =>
  optional(z.number().check(z.refine((amount) => amount >= 0 && amount <= most)));
export const starsParam = amountParam(mostStars);
export const ppParam = amountParam(mostPp);
export const lengthParam = amountParam(longestLength);
export const bpmParam = amountParam(mostBpm);
/** The ids of tags, as in 15-19. The router reads a single one as a number. */
export const tagsParam = optional(
  z.union([z.int().check(z.positive()), z.string().check(z.regex(/^\d+(-\d+)*$/))]),
);
/** The same in a search. */
export const searchedKeysParam = optional(z.literal(searchedKeyCounts));
export const modsForPpParam = optional(z.literal(modsForPp));
export const countryParam = optional(
  z.string().check(z.regex(/^[a-z]{2}$/i), z.refine(isKnownCountry), z.toLowerCase()),
);
/** Mods that plays have to have, such as HDDT, or NM for none. */
export const modsParam = optional(z.string().check(z.refine((text) => parseModFilter(text) !== undefined)));
export const oneOfParam = <const T extends string>(values: readonly T[]) => optional(z.enum(values));
/** Where to go after logging in. */
export const redirectParam = optional(z.pipe(z.string(), z.transform(safeRedirect)));
/** Shows the page in a language, whatever the visitor chose. Every page has it. */
export const languageParam = oneOfParam(languages.map(({ code }) => code));
