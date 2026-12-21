import type { PlayerScore } from "#/api/playerScores";
import { useI18n } from "#/i18n/I18n";
import { ScoreRow } from "./ScoreRow";
import "#/styles/grades.css";
import "#/styles/ranking-table.css";
import "./ScoreTable.css";

interface ScoreTableProps {
  scores: readonly PlayerScore[];
  /** Whether they have their place in the list, as the best scores do. */
  numbered: boolean;
  onOpen: (score: PlayerScore) => void;
}

/** Scores with their beatmaps, the most important numbers about them, and their pp last. */
export const ScoreTable = ({ scores, numbered, onOpen }: ScoreTableProps) => {
  const { t } = useI18n();
  return (
    <table className="ranking-table profile-score-table">
      <thead>
        <tr>
          {numbered && (
            <th scope="col" className="ranking-rank">
              {t("Rank")}
            </th>
          )}
          <th scope="col" className="ranking-name">
            {t("Beatmap")}
          </th>
          <th scope="col" className="ranking-wide">
            {t("Accuracy")}
          </th>
          <th scope="col" className="ranking-wide">
            {t("Misses")}
          </th>
          <th scope="col" className="ranking-wide">
            {t("Time")}
          </th>
          <th scope="col" className="ranking-sorted">
            {t("PP")}
          </th>
          <th scope="col" className="profile-score-more">
            <span className="sr-only">{t("Score details")}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {scores.map((score, index) => (
          <ScoreRow key={score.id} score={score} place={numbered ? index + 1 : undefined} onOpen={onOpen} />
        ))}
      </tbody>
    </table>
  );
};
