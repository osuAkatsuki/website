import type { Mode } from "./modes";

/** What the game shows for a play, from worst to best. With Hidden or Flashlight, S and SS are silver. */
export const grades = ["F", "D", "C", "B", "A", "S", "SHD", "SS", "SSHD"] as const;
export type Grade = (typeof grades)[number];

/** A play, with the names that the API has. */
export interface Play {
  mods: number;
  accuracy: number;
  count_300: number;
  count_100: number;
  count_50: number;
  count_miss: number;
  passed: boolean;
}

// Hidden, Flashlight and Fade In
const silverMods = (1 << 3) | (1 << 10) | (1 << 20);

const byAccuracy = (accuracy: number, limits: readonly [number, number, number, number]) => {
  const [s, a, b, c] = limits;
  if (accuracy === 100) return "SS";
  if (accuracy > s) return "S";
  if (accuracy > a) return "A";
  if (accuracy > b) return "B";
  return accuracy > c ? "C" : "D";
};

const byHits = (play: Play) => {
  const total = play.count_300 + play.count_100 + play.count_50 + play.count_miss;
  const great = play.count_300 / total;
  const flawless = play.count_miss === 0;
  if (play.count_300 === total) return "SS";
  if (great > 0.9 && play.count_50 / total <= 0.01 && flawless) return "S";
  if (great > 0.9 || (great > 0.8 && flawless)) return "A";
  if (great > 0.8 || (great > 0.7 && flawless)) return "B";
  return great > 0.6 ? "C" : "D";
};

const plainGrade = (mode: Mode, play: Play) => {
  switch (mode) {
    case 0:
    case 1:
      return byHits(play);
    case 2:
      return byAccuracy(play.accuracy, [98, 94, 90, 85]);
    case 3:
      return byAccuracy(play.accuracy, [95, 90, 80, 70]);
  }
};

export const gradeOf = (mode: Mode, play: Play): Grade => {
  if (!play.passed) return "F";
  const grade = plainGrade(mode, play);
  const silver = (play.mods & silverMods) !== 0;
  return silver && (grade === "SS" || grade === "S") ? `${grade}HD` : grade;
};
