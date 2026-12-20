import type { ReactNode } from "react";
import type { PlaysChoice } from "#/api/playerScores";
import { type Profile, type Statistics, statisticsOf } from "#/api/profile";
import { ChosenPart } from "#/components/ChosenPart";
import { FlagLink } from "#/components/FlagLink";
import { useTimeZone } from "#/components/useTimeZone";
import { daysHoursMinutes, formatNumber, formatPercent } from "#/domain/format";
import { formatDay } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { usePeakRank } from "#/queries/playerHistory";
import "./PlayerStatistics.css";

interface PlayerStatisticsProps {
  profile: Profile;
  choice: PlaysChoice;
}

export const PlayerStatistics = ({ profile, choice }: PlayerStatisticsProps) => {
  const { t } = useI18n();
  const statistics = statisticsOf(profile, choice.mode, choice.variant);
  const globalRank = statistics.global_leaderboard_rank;
  const countryRank = statistics.country_leaderboard_rank;

  return (
    <div className="ui segment">
      <div className="column">
        {profile.tbadges && (
          <div className="tournament-badges">
            {profile.tbadges.map(({ name, icon }) => (
              <div key={icon} className="tournament-badge" data-tooltip={name}>
                <img className="badge-image" src={icon} alt={name} />
              </div>
            ))}
          </div>
        )}
        <table className="ui very basic two column compact table nopad">
          <tbody>
            <Row name={t("Global rank")}>{globalRank === null ? t("N/A") : `#${globalRank}`}</Row>
            <PeakRank choice={choice} />
            <Row
              name={
                <>
                  {t("Country rank")}{" "}
                  <FlagLink
                    country={profile.country}
                    choice={choice}
                    flagClassName="new-flag new-flag-margin"
                  />
                </>
              }
            >
              {countryRank === null ? t("N/A") : `#${countryRank}`}
            </Row>
            <Row name={t("PP")}>{formatNumber(statistics.pp)}</Row>
            <Row name={t("Ranked score")}>{formatNumber(statistics.ranked_score)}</Row>
            <Row name={t("Total score")}>{formatNumber(statistics.total_score)}</Row>
            <Row name={t("Playcount")}>{formatNumber(statistics.playcount)}</Row>
            <Row name={t("Playtime")}>
              {t("{{ days }}d {{ hours }}h {{ minutes }}m", daysHoursMinutes(statistics.playtime))}
            </Row>
            <Row name={t("Replays watched")}>{formatNumber(statistics.replays_watched)}</Row>
            <Row name={t("Total hits")}>{formatNumber(statistics.total_hits)}</Row>
            <Row name={t("Accuracy")}>{formatPercent(statistics.accuracy)}</Row>
            <Row name={t("Max combo")}>{formatNumber(statistics.max_combo)}</Row>
            <Row name={t("Followers")}>{formatNumber(profile.followers)}</Row>
          </tbody>
        </table>
        <Grades grades={statistics.grades} />
        <Level level={statistics.level} />
      </div>
    </div>
  );
};

/** It comes from another service. The row is always there, and always as high, so that nothing moves. */
const PeakRank = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  return (
    <tr className="peak-rank">
      <td>
        <b>{t("Peak global rank")}</b>
      </td>
      <td className="right aligned">
        <ChosenPart choice={choice} placeholder="…" failed={t("N/A")}>
          {(shown) => <PeakRankAndDay choice={shown} />}
        </ChosenPart>
      </td>
    </tr>
  );
};

const PeakRankAndDay = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const timeZone = useTimeZone();
  const peak = usePeakRank(choice);
  if (!peak) return t("N/A");
  return (
    <>
      #{formatNumber(peak.rank)}
      <small>{formatDay(new Date(peak.captured_at), language, timeZone)}</small>
    </>
  );
};

const Row = ({ name, children }: { name: ReactNode; children: ReactNode }) => (
  <tr>
    <td>
      <b>{name}</b>
    </td>
    <td className="right aligned">{children}</td>
  </tr>
);

const Grades = ({ grades }: { grades: Statistics["grades"] }) => {
  const shown = [
    { grade: "xh", label: "SS", count: grades.xh_count },
    { grade: "x", label: "SS", count: grades.x_count },
    { grade: "sh", label: "S", count: grades.sh_count },
    { grade: "s", label: "S", count: grades.s_count },
    { grade: "a", label: "A", count: grades.a_count },
  ];
  return (
    <div className="grade-counts">
      {shown.map(({ grade, label, count }) => (
        <div key={grade} className={`grade-badge grade-badge-${grade}`}>
          <span className="grade-label">{label}</span>
          <span className="grade-count">{formatNumber(count)}</span>
        </div>
      ))}
    </div>
  );
};

const Level = ({ level }: { level: number }) => {
  const { t } = useI18n();
  const reached = Math.floor(level);
  const progress = `${((level - reached) * 100).toFixed(0)}%`;
  return (
    <div className="ui blue progress little margin top level-progress">
      <div className="bar" style={{ width: progress }}>
        <div className="progress">{progress}</div>
      </div>
      <div className="label">{t("Level {{ level }}", { level: reached })}</div>
    </div>
  );
};
