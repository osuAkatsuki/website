import type { BeatmapScore } from "#/api/beatmaps";
import { type Grade, gradeOf, grades } from "#/domain/grades";
import type { Mode } from "#/domain/modes";
import { modsOf } from "#/domain/mods";
import { sortedBy } from "#/domain/sorting";

export interface RankedScore extends BeatmapScore {
  rank: number;
  grade: Grade;
}

/** Adds what the API leaves out to scores that are sorted from first to last. */
export const toRankedScores = (scores: readonly BeatmapScore[], mode: Mode): RankedScore[] =>
  scores.map((score, index) => ({
    ...score,
    rank: index + 1,
    grade: gradeOf(mode, { ...score, passed: true }),
  }));

/** What the columns are sorted by. */
const columnValues = {
  rank: ({ rank }: RankedScore) => rank,
  grade: ({ grade }: RankedScore) => grades.indexOf(grade),
  score: ({ score }: RankedScore) => score,
  accuracy: ({ accuracy }: RankedScore) => accuracy,
  combo: ({ max_combo }: RankedScore) => max_combo,
  pp: ({ pp }: RankedScore) => pp,
  mods: ({ mods }: RankedScore) =>
    modsOf(mods)
      .map(({ acronym }) => acronym)
      .join(" "),
  time: ({ time }: RankedScore) => Date.parse(time),
};

export type Column = keyof typeof columnValues;

export interface Sorting {
  column: Column;
  direction: "ascending" | "descending";
}

export const sortScores = (scores: readonly RankedScore[], { column, direction }: Sorting): RankedScore[] =>
  sortedBy(scores, columnValues[column], direction === "descending");
