import type { Mode } from "./modes";

/** osu! shows mods in this order of their types, and alphabetically within a type. */
const modTypes = ["easier", "harder", "conversion", "automation", "system"] as const;
type ModType = (typeof modTypes)[number];

export interface Mod {
  acronym: string;
  name: string;
  type: ModType;
  /**
   * What the mod multiplies a score by in osu!, taiko, catch and mania. Mods without it make the score 0, or
   * it depends on the beatmap.
   */
  multipliers?: readonly [number, number, number, number];
}

const mod = (acronym: string, name: string, type: ModType, multipliers?: Mod["multipliers"]): Mod => ({
  acronym,
  name,
  type,
  ...(multipliers && { multipliers }),
});

/** In the order of their bits. */
const allMods: readonly Mod[] = [
  mod("NF", "No Fail", "easier", [0.5, 0.5, 0.5, 0.5]),
  mod("EZ", "Easy", "easier", [0.5, 0.5, 0.5, 0.5]),
  mod("TD", "Touch Device", "system", [1, 1, 1, 1]),
  mod("HD", "Hidden", "harder", [1.06, 1.06, 1.06, 1]),
  mod("HR", "Hard Rock", "harder", [1.06, 1.06, 1.12, 1]),
  mod("SD", "Sudden Death", "harder", [1, 1, 1, 1]),
  mod("DT", "Double Time", "harder", [1.12, 1.12, 1.06, 1]),
  mod("RX", "Relax", "automation"),
  mod("HT", "Half Time", "easier", [0.3, 0.3, 0.3, 0.5]),
  mod("NC", "Nightcore", "harder", [1.12, 1.12, 1.06, 1]),
  mod("FL", "Flashlight", "harder", [1.12, 1.12, 1.12, 1]),
  mod("AT", "Auto", "automation"),
  mod("SO", "Spun Out", "automation", [0.9, 0.9, 0.9, 0.9]),
  mod("AP", "Autopilot", "automation"),
  mod("PF", "Perfect", "harder", [1, 1, 1, 1]),
  mod("4K", "4 Keys", "conversion"),
  mod("5K", "5 Keys", "conversion"),
  mod("6K", "6 Keys", "conversion"),
  mod("7K", "7 Keys", "conversion"),
  mod("8K", "8 Keys", "conversion"),
  mod("FI", "Fade In", "harder", [1, 1, 1, 1]),
  mod("RD", "Random", "conversion"),
  mod("CN", "Cinema", "automation"),
  mod("TP", "Target Practice", "conversion"),
  mod("9K", "9 Keys", "conversion"),
  mod("CP", "Co-op", "conversion"),
  mod("1K", "1 Key", "conversion"),
  mod("3K", "3 Keys", "conversion"),
  mod("2K", "2 Keys", "conversion"),
  mod("V2", "ScoreV2", "system", [1, 1, 1, 1]),
  mod("MR", "Mirror", "conversion", [1, 1, 1, 1]),
];

export const modNamed = (acronym: FilterMod): Mod => {
  const found = allMods.find((mod) => mod.acronym === acronym);
  if (!found) throw new Error(`There is no mod ${acronym}`);
  return found;
};

/** Scores with the first mod also have the second, which isn't shown. */
const including = [
  ["NC", "DT"],
  ["PF", "SD"],
] as const;

/** Returns the mods that the bits of a number stand for, in the order in which they're shown. */
export const modsOf = (bits: number): Mod[] => {
  const used = allMods.filter((_, bit) => (bits & (1 << bit)) !== 0);
  const has = (acronym: string) => used.some((other) => other.acronym === acronym);
  const hidden = including.filter(([shown]) => has(shown)).map(([, other]) => other);
  return used
    .filter(({ acronym }) => !hidden.some((other) => other === acronym))
    .sort(
      (a, b) =>
        modTypes.indexOf(a.type) - modTypes.indexOf(b.type) || a.acronym.localeCompare(b.acronym, "en"),
    );
};

/** The mods that plays can be filtered by, in the order in which players write them, such as HDDT. */
const filterMods = ["EZ", "NF", "HT", "HD", "FI", "DT", "HR", "FL"] as const;
export type FilterMod = (typeof filterMods)[number];

/** Returns the mods that plays of a mode can be filtered by. Only mania has Fade In. */
export const filterModsOf = (mode: Mode): FilterMod[] =>
  filterMods.filter((mod) => mod !== "FI" || mode === 3);

/** Exactly these mods, or none if it's empty. */
export type ModFilter = readonly FilterMod[];

/** Returns the filter if all of its mods are possible, and otherwise none. */
export const modFilterOf = (possible: readonly FilterMod[], mods?: ModFilter): ModFilter | undefined =>
  mods?.every((mod) => possible.includes(mod)) ? mods : undefined;

/** How addresses write that a play has no mods. */
const noMods = "NM";

/** Reads what `modFilterText` wrote. Anything else is undefined. */
export const parseModFilter = (text: string): ModFilter | undefined => {
  const written = text.toUpperCase();
  if (written === noMods) return [];
  const mods = filterMods.filter((mod) => written.match(/../g)?.includes(mod));
  return written !== "" && written.length === 2 * mods.length ? mods : undefined;
};

/** Returns how addresses write mods, such as HDDT. */
export const modFilterText = (mods: ModFilter): string => (mods.length === 0 ? noMods : mods.join(""));

/** Returns the bits of the mods. Nightcore also has the one of Double Time. */
export const modFilterBits = (mods: ModFilter): number =>
  mods.reduce((bits, mod) => bits | (1 << allMods.indexOf(modNamed(mod))), 0);

/** Returns how much faster the bits of mods make a beatmap. */
export const speedOf = (bits: number): number => {
  if (bits & modFilterBits(["DT"])) return 1.5;
  return bits & modFilterBits(["HT"]) ? 0.75 : 1;
};

/** Mods that the game doesn't allow together. */
const exclusive = [
  ["EZ", "HR"],
  ["HT", "DT"],
  ["HD", "FI"],
] as const satisfies readonly (readonly FilterMod[])[];

/**
 * Returns the mods with one more, instead of those that it doesn't go with, or without it if it's there. Without the last
 * one it's undefined, for plays with any mods.
 */
export const toggleMod = (mods: ModFilter, mod: FilterMod): ModFilter | undefined => {
  if (mods.includes(mod)) return mods.length === 1 ? undefined : mods.filter((other) => other !== mod);
  const replaced: readonly FilterMod[] = exclusive.find((pair) => pair.some((other) => other === mod)) ?? [];
  return filterMods.filter((other) => other === mod || (mods.includes(other) && !replaced.includes(other)));
};

/** Returns what mods multiply a score by together, or undefined if there is no such number. */
export const scoreMultiplier = (mods: readonly Mod[], mode: Mode): number | undefined => {
  let total = 1;
  for (const { multipliers } of mods) {
    if (!multipliers) return undefined;
    total *= multipliers[mode];
  }
  return Number(total.toFixed(2));
};
