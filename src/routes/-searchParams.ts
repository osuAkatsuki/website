import { z } from "zod/mini";
import { isKnownCountry } from "#/domain/countries";
import { languages } from "#/domain/languages";
import { rankedKeyCounts } from "#/domain/modes";
import { parseModFilter } from "#/domain/mods";
import { safeRedirect } from "#/domain/redirects";
import { longestSearch, mostStars } from "#/domain/searches";

// Addresses can be typed or outdated, so whatever is wrong counts as missing.
const optional = <T extends z.ZodMiniType>(schema: T) => z.catch(z.optional(schema), undefined);

export const modeParam = optional(z.literal([0, 1, 2, 3]));
export const variantParam = optional(z.literal([0, 1, 2]));
/** How many keys mania beatmaps have. */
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
/** A number of stars, as far as they can be chosen. */
export const starsParam = optional(z.number().check(z.refine((stars) => stars >= 0 && stars <= mostStars)));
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
