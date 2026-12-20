import { Link } from "@tanstack/react-router";
import type { MatchScore } from "#/api/matches";
import { FlagLink } from "#/components/FlagLink";
import { ModBadges } from "#/components/ModBadges";
import { formatNumber, formatPercent } from "#/domain/format";
import type { Scoring, Team } from "#/domain/matches";
import type { Mode } from "#/domain/modes";
import { useI18n } from "#/i18n/I18n";
import "./PlayerScore.css";

const teamClasses: Record<Team, string> = { 0: "team-no-team", 1: "team-blue", 2: "team-red" };

interface PlayerScoreProps {
  score: MatchScore;
  mode: Mode;
  scoring: Scoring;
}

export const PlayerScore = ({ score, mode, scoring }: PlayerScoreProps) => {
  const { t } = useI18n();
  const { user } = score;
  return (
    <div className="score-box">
      <div className={teamClasses[score.team]} />
      <div className="score-box-details">
        <div className="score-box-details-left">
          <div className="score-box-username">
            <Link to="/u/$user" params={{ user: String(user.id) }}>
              {user.username}
            </Link>
          </div>
          <FlagLink
            country={user.country}
            choice={{ mode: 0, variant: 0 }}
            className="score-flag-link"
            flagClassName="score-box-user-flag"
          />
        </div>
        <div className="score-box-details-right">
          <div className="score-box-right-top">
            {!score.passed && <div className="score-box-failed">{t("FAILED")}</div>}
            <div className="score-box-right-mods">
              <ModBadges mods={score.mods} mode={mode} />
            </div>
            <MainAttributes score={score} scoring={scoring} />
          </div>
          <div className="score-box-right-bottom">
            <Attribute name="300" value={formatNumber(score.count_300)} />
            <Attribute name="100" value={formatNumber(score.count_100)} />
            <Attribute name="50" value={formatNumber(score.count_50)} />
            <Attribute name={t("Miss")} value={formatNumber(score.count_miss)} />
            <Attribute name={t("Geki")} value={formatNumber(score.count_geki)} />
            <Attribute name={t("Katu")} value={formatNumber(score.count_katu)} last />
          </div>
        </div>
      </div>
    </div>
  );
};

/** What the players competed for is last, and bigger. */
const MainAttributes = ({ score, scoring }: { score: MatchScore; scoring: Scoring }) => {
  const { t } = useI18n();
  const points = { name: t("Score"), value: formatNumber(score.score) };
  const accuracy = { name: t("Accuracy"), value: formatPercent(score.accuracy) };
  const combo = { name: t("Combo"), value: formatNumber(score.max_combo) };
  const attributes = {
    0: [combo, accuracy, points],
    1: [combo, points, accuracy],
    2: [points, accuracy, combo],
    3: [combo, accuracy, points],
  }[scoring];
  return attributes.map(({ name, value }, index) => (
    <Attribute key={name} name={name} value={value} last={index === 2} big={index === 2} />
  ));
};

interface AttributeProps {
  name: string;
  value: string;
  last?: boolean;
  big?: boolean;
}

const Attribute = ({ name, value, last = false, big = false }: AttributeProps) => (
  <div className={`score-box-attribute${last ? " attribute-last" : ""}`}>
    <div className="score-box-attribute-name">{name}</div>
    <div className={`score-box-attribute-value${big ? " scoring-value" : ""}`}>{value}</div>
  </div>
);
