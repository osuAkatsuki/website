import { useState } from "react";
import type { BeatmapScoresChoice } from "#/api/beatmaps";
import { EmptyState } from "#/components/EmptyState";
import { ModBadges } from "#/components/ModBadges";
import { type MiddleColumn, RankingTable } from "#/components/RankingTable";
import { TimeAgo } from "#/components/TimeAgo";
import { scoresRankedBy } from "#/domain/beatmaps";
import { formatNumber, formatPercent } from "#/domain/format";
import { replayUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useBeatmapScores } from "#/queries/beatmaps";
import { type Column, type RankedScore, sortScores, type Sorting, toRankedScores } from "./rankedScores";
import { ScorePlayer } from "./ScorePlayer";
import "#/styles/grades.css";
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

  if (scores.length === 0) {
    return <EmptyState title={t("No scores yet")} description={t("Be the first to set a score!")} />;
  }

  const sortedBy = (column: Column) => ({
    direction: sorting?.column === column ? sorting.direction : undefined,
    onSort: (direction: Sorting["direction"]) => {
      setSorting({ column, direction });
    },
  });

  const score = {
    heading: t("Score"),
    cell: (row: RankedScore) => formatNumber(row.score),
    sorting: sortedBy("score"),
  };
  const pp = {
    heading: t("PP"),
    cell: (row: RankedScore) => `${formatNumber(Math.round(row.pp))}pp`,
    sorting: sortedBy("pp"),
  };
  const [rankedBy, other] = scoresRankedBy(choice.variant) === "pp" ? [pp, score] : [score, pp];

  const middle: MiddleColumn<RankedScore>[] = [
    { heading: t("Grade"), cell: gradeOf, sorting: sortedBy("grade") },
    { ...other, movesBelowName: true },
    {
      heading: t("Accuracy"),
      cell: ({ accuracy }) => formatPercent(accuracy),
      sorting: sortedBy("accuracy"),
      movesBelowName: true,
      goesFirst: true,
    },
    {
      heading: `${t("Combo")} (${maxCombo})`,
      cell: ({ max_combo }) => `${formatNumber(max_combo)}x`,
      sorting: sortedBy("combo"),
      movesBelowName: true,
      goesFirst: true,
    },
    {
      heading: t("Mods"),
      cell: ({ mods }) => <ModBadges mods={mods} mode={choice.mode} />,
      sorting: sortedBy("mods"),
      movesBelowName: true,
      goesFirst: true,
    },
    {
      heading: t("Time"),
      cell: ({ time }) => <TimeAgo date={new Date(time)} short />,
      sorting: sortedBy("time"),
      movesBelowName: true,
    },
    { heading: t("Replay"), cell: ({ id }) => <ReplayLink scoreId={id} /> },
  ];

  return (
    <RankingTable
      className="beatmap-score-table"
      rows={sorting ? sortScores(scores, sorting) : scores}
      rankOf={({ rank }) => rank}
      rank={{ heading: t("Rank"), sorting: sortedBy("rank") }}
      name={{ heading: t("Player"), cell: ({ user }) => <ScorePlayer player={user} choice={choice} /> }}
      middle={middle}
      rankedBy={{ ...rankedBy, narrowNote: gradeOf }}
    />
  );
};

const gradeOf = ({ grade }: RankedScore) => (
  <span className={`beatmap-grade rank-${grade}`}>{grade.replace("HD", "+")}</span>
);

const ReplayLink = ({ scoreId }: { scoreId: string }) => {
  const { t } = useI18n();
  return (
    <a href={replayUrl(scoreId)} className="beatmap-replay-link" title={t("Download Replay")}>
      <i className="fa-solid fa-download" aria-hidden="true" />
      {t("Get")}
    </a>
  );
};
