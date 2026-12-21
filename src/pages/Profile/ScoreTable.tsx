import type { PlayerScore, PlaysChoice } from "#/api/playerScores";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { ScoreRow } from "./ScoreRow";
import "#/styles/grades.css";
import "./ScoreTable.css";

interface ScoreTableProps {
  scores: readonly PlayerScore[];
  /** Whose scores they are, and of which leaderboards. */
  choice: PlaysChoice;
  onOpen: (score: PlayerScore) => void;
}

/**
 * Scores with their beatmaps, the most important numbers about them, and their pp. Players can pin their own scores
 * with a button after that.
 */
export const ScoreTable = ({ scores, choice, onOpen }: ScoreTableProps) => {
  const { t } = useI18n();
  const canPin = useSession()?.id === choice.playerId;
  return (
    <table className="profile-score-table">
      <thead>
        <tr>
          <th scope="col" className="profile-score-beatmap-column">
            {t("Beatmap")}
          </th>
          <th scope="col" className="profile-score-number profile-score-accuracy-column">
            {t("Accuracy")}
          </th>
          <th scope="col" className="profile-score-number profile-score-misses-column">
            {t("Misses")}
          </th>
          <th scope="col" className="profile-score-number">
            {t("When")}
          </th>
          <th scope="col" className="profile-score-pp">
            {t("pp")}
          </th>
          {canPin && (
            <th scope="col" className="profile-score-pin">
              <span className="sr-only">{t("Pin Score")}</span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {scores.map((score) => (
          <ScoreRow key={score.id} score={score} pinnedFor={canPin ? choice : undefined} onOpen={onOpen} />
        ))}
      </tbody>
    </table>
  );
};
