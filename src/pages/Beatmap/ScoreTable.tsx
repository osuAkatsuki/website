import { type ReactNode, useState } from "react";
import type { BeatmapScoresChoice } from "#/api/beatmaps";
import { EmptyState } from "#/components/EmptyState";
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

  const heading = ({ column, name, className }: { column: Column; name: string; className: string }) => (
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

  if (scores.length === 0) {
    return <EmptyState title={t("No scores yet")} description={t("Be the first to set a score!")} />;
  }

  return (
    <table className="ranking-table beatmap-score-table">
      <thead>
        <tr>
          {heading({ column: "rank", name: t("Rank"), className: "ranking-rank" })}
          <th scope="col" className="ranking-name">
            {t("Player")}
          </th>
          {heading({
            column: "grade",
            name: t("Grade"),
            className: "beatmap-column beatmap-grade beatmap-tablet-column",
          })}
          {rankedBy === "pp"
            ? heading({
                column: "score",
                name: names.score,
                className: "beatmap-column beatmap-tablet-column",
              })
            : heading({ column: "pp", name: names.pp, className: "beatmap-column beatmap-tablet-column" })}
          {heading({
            column: "accuracy",
            name: t("Accuracy"),
            className: "beatmap-column beatmap-wide-column",
          })}
          {heading({
            column: "combo",
            name: `${t("Combo")} (${maxCombo})`,
            className: "beatmap-column beatmap-wide-column",
          })}
          {heading({ column: "mods", name: t("Mods"), className: "beatmap-column beatmap-wide-column" })}
          {heading({ column: "time", name: t("Time"), className: "beatmap-column beatmap-tablet-column" })}
          <th scope="col" className="beatmap-column beatmap-tablet-column">
            {t("Replay")}
          </th>
          {heading({ column: rankedBy, name: names[rankedBy], className: "ranking-sorted" })}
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
