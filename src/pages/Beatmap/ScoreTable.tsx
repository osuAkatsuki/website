import { type ReactNode, useState } from "react";
import type { BeatmapScoresChoice } from "#/api/beatmaps";
import { scoresRankedBy } from "#/domain/beatmaps";
import { useI18n } from "#/i18n/I18n";
import { useBeatmapScores } from "#/queries/beatmaps";
import { type Column, sortScores, type Sorting, toRankedScores } from "./rankedScores";
import { ScoreRow } from "./ScoreRow";
import "#/styles/grades.css";
import "#/styles/ranking-table.css";
import "./ScoreTable.css";

interface ScoreTableProps {
  choice: BeatmapScoresChoice;
  /** The beatmap's. */
  maxCombo: number;
}

/**
 * The best scores on a beatmap. What they're ranked by, score or pp, is the last column. With a new key, they're in
 * their usual order again.
 */
export const ScoreTable = ({ choice, maxCombo }: ScoreTableProps) => {
  const { t } = useI18n();
  const scores = toRankedScores(useBeatmapScores(choice), choice.mode);
  const [sorting, setSorting] = useState<Sorting>();
  const rankedBy = scoresRankedBy(choice.variant);
  const names = { score: t("Score"), pp: t("PP") };

  const heading = (column: Column, name: string, className: string) => (
    <SortableHeading
      className={className}
      direction={sorting?.column === column ? sorting.direction : undefined}
      onSort={(direction) => {
        setSorting({ column, direction });
      }}
    >
      {name}
    </SortableHeading>
  );

  return (
    <table className="ranking-table beatmap-score-table">
      <thead>
        <tr>
          {heading("rank", t("Rank"), "ranking-rank")}
          <th scope="col" className="ranking-name">
            {t("Player")}
          </th>
          {heading("grade", t("Grade"), "ranking-wide beatmap-grade")}
          {rankedBy === "pp"
            ? heading("score", names.score, "ranking-wide")
            : heading("pp", names.pp, "ranking-wide")}
          {heading("accuracy", t("Accuracy"), "ranking-wide")}
          {heading("combo", `${t("Combo")} (${maxCombo})`, "ranking-wide")}
          {heading("mods", t("Mods"), "ranking-wide beatmap-mods")}
          {heading("time", t("Time"), "ranking-wide")}
          <th scope="col" className="ranking-wide beatmap-replay">
            {t("Replay")}
          </th>
          {heading(rankedBy, names[rankedBy], "ranking-sorted")}
        </tr>
      </thead>
      <tbody>
        {(sorting ? sortScores(scores, sorting) : scores).map((score) => (
          <ScoreRow key={score.id} score={score} choice={choice} />
        ))}
      </tbody>
    </table>
  );
};

interface SortableHeadingProps {
  className: string;
  /** Undefined if the table isn't sorted by this column. */
  direction: Sorting["direction"] | undefined;
  onSort: (direction: Sorting["direction"]) => void;
  children: ReactNode;
}

const SortableHeading = ({ className, direction, onSort, children }: SortableHeadingProps) => (
  <th scope="col" className={className} aria-sort={direction}>
    <button
      type="button"
      className="plain"
      onClick={() => {
        onSort(direction === "ascending" ? "descending" : "ascending");
      }}
    >
      {children}
      {direction && (
        <i
          className={`fa-solid ${direction === "ascending" ? "fa-caret-up" : "fa-caret-down"}`}
          aria-hidden="true"
        />
      )}
    </button>
  </th>
);
