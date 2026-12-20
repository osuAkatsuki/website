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

/** Returns what mods multiply a score by together, or undefined if there is no such number. */
export const scoreMultiplier = (mods: readonly Mod[], mode: Mode): number | undefined => {
  let total = 1;
  for (const { multipliers } of mods) {
    if (!multipliers) return undefined;
    total *= multipliers[mode];
  }
  return Number(total.toFixed(2));
};
