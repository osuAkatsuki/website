import { type ReactNode, useState } from "react";
import type { BeatmapScoresChoice } from "#/api/beatmaps";
import { useI18n } from "#/i18n/I18n";
import { useBeatmapScores } from "#/queries/beatmaps";
import { type Column, sortScores, type Sorting, toRankedScores } from "./rankedScores";
import { ScoreRow } from "./ScoreRow";
import "#/styles/grades.css";
import "#/styles/leaderboard-table.css";
import "./ScoreTable.css";

interface ScoreTableProps {
  choice: BeatmapScoresChoice;
  /** The beatmap's. */
  maxCombo: number;
}

/** The best scores on a beatmap. With a new key, they're in their usual order again. */
export const ScoreTable = ({ choice, maxCombo }: ScoreTableProps) => {
  const { t } = useI18n();
  const scores = toRankedScores(useBeatmapScores(choice), choice.mode);
  const [sorting, setSorting] = useState<Sorting>();

  const heading = (column: Column, name: string) => (
    <SortableHeading
      direction={sorting?.column === column ? sorting.direction : undefined}
      onSort={(direction) => {
        setSorting({ column, direction });
      }}
    >
      {name}
    </SortableHeading>
  );

  return (
    <table className="ui table sortable leaderboard-table">
      <thead>
        <tr>
          {heading("rank", t("Rank"))}
          <th className="t-heading center aligned width-30 disabled">
            <span className="sr-only">{t("Player")}</span>
          </th>
          {heading("grade", t("Grade"))}
          {heading("score", t("Score"))}
          {heading("accuracy", t("Accuracy"))}
          {heading("combo", `${t("Combo")} (${maxCombo})`)}
          {heading("pp", t("PP"))}
          {heading("mods", t("Mods"))}
          {heading("time", t("Time"))}
          <th className="t-heading center aligned no-sort">{t("Replay")}</th>
        </tr>
      </thead>
      <tbody>
        {(sorting ? sortScores(scores, sorting) : scores).map((score) => (
          <ScoreRow key={score.id} score={score} mode={choice.mode} />
        ))}
      </tbody>
    </table>
  );
};

interface SortableHeadingProps {
  /** Undefined if the table isn't sorted by this column. */
  direction: Sorting["direction"] | undefined;
  onSort: (direction: Sorting["direction"]) => void;
  children: ReactNode;
}

const SortableHeading = ({ direction, onSort, children }: SortableHeadingProps) => (
  <th className={`t-heading center aligned${direction ? ` sorted ${direction}` : ""}`} aria-sort={direction}>
    <button
      type="button"
      className="plain"
      onClick={() => {
        onSort(direction === "ascending" ? "descending" : "ascending");
      }}
    >
      {children}
    </button>
  </th>
);
