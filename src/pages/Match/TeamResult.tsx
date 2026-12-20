import type { MatchScore } from "#/api/matches";
import { formatNumber, formatPercent } from "#/domain/format";
import { type Scoring, teamResults } from "#/domain/matches";
import { RichText, useI18n } from "#/i18n/I18n";
import "./TeamResult.css";

const formatResult = (scoring: Scoring, value: number) =>
  scoring === 1 ? formatPercent(value) : formatNumber(Math.floor(value));

/** What both teams reached in a game, and which one won. */
export const TeamResult = ({ scoring, scores }: { scoring: Scoring; scores: readonly MatchScore[] }) => {
  const { t } = useI18n();
  const { blue, red } = teamResults(scoring, scores);
  const difference = formatResult(scoring, Math.abs(blue - red));
  return (
    <>
      <div className="team-score-displayer">
        <div className="team-score-container">
          <span className="team-name">{t("Blue Team")}</span>
          <span className="team-score">{formatResult(scoring, blue)}</span>
        </div>
        <div className="team-score-container">
          <span className="team-name">{t("Red Team")}</span>
          <span className="team-score">{formatResult(scoring, red)}</span>
        </div>
      </div>
      <div className="team-difference-win">
        {blue === red && t("The game ended in a draw.")}
        {blue > red && <RichText text="<b>Blue Team</b> wins by {{ difference }}" values={{ difference }} />}
        {red > blue && <RichText text="<b>Red Team</b> wins by {{ difference }}" values={{ difference }} />}
      </div>
    </>
  );
};
