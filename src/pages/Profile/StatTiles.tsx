import type { ReactNode } from "react";
import type { PlaysChoice } from "#/api/playerScores";
import { type Profile, statisticsOf } from "#/api/profile";
import { ChosenPart } from "#/components/ChosenPart";
import { linePath, placeTime, placeValues } from "#/domain/chart";
import { daysHoursMinutes, formatNumber, formatPercent } from "#/domain/format";
import { changeIn, lastDays } from "#/domain/history";
import { formatMonth, recordsTimeZone } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { useHistory, usePeakRank } from "#/queries/playerHistory";
import "./StatTiles.css";

/** The days that the change of the rank and the pp is about. */
const changeDays = 30;

interface StatTilesProps {
  profile: Profile;
  choice: PlaysChoice;
}

/** The numbers that matter the most, with how they changed. The rank is the biggest. */
export const StatTiles = ({ profile, choice }: StatTilesProps) => {
  const { t } = useI18n();
  const statistics = statisticsOf(profile, choice.mode, choice.variant);
  const rank = statistics.global_leaderboard_rank;
  const { days, hours } = daysHoursMinutes(statistics.playtime);
  return (
    <dl className="stat-tiles">
      <div className="info-card stat-tile stat-tile-rank">
        <dt>{t("Global rank")}</dt>
        <dd>
          <span className="stat-tile-value profile-rank">
            {rank === null ? t("N/A") : `#${formatNumber(rank)}`}
          </span>
          <ChosenPart choice={choice} placeholder={<Line />} failed={<Line />}>
            {(shown) => <RankChange choice={shown} />}
          </ChosenPart>
          <ChosenPart choice={choice} placeholder={<Line peak />} failed={<Line peak />}>
            {(shown) => <PeakRank choice={shown} />}
          </ChosenPart>
        </dd>
      </div>
      <div className="info-card stat-tile">
        <dt>{t("Performance")}</dt>
        <dd>
          <span className="stat-tile-value">{formatNumber(Math.round(statistics.pp))}pp</span>
          <ChosenPart choice={choice} placeholder={<PpPlaceholder />} failed={<PpPlaceholder />}>
            {(shown) => <PpChange choice={shown} />}
          </ChosenPart>
        </dd>
      </div>
      <div className="info-card stat-tile">
        <dt>{t("Accuracy")}</dt>
        <dd>
          <span className="stat-tile-value">{formatPercent(statistics.accuracy)}</span>
          <Line>{t("Max combo {{ combo }}", { combo: `${formatNumber(statistics.max_combo)}x` })}</Line>
        </dd>
      </div>
      <div className="info-card stat-tile">
        <dt>{t("Play time")}</dt>
        <dd>
          <span className="stat-tile-value">{t("{{ days }}d {{ hours }}h", { days, hours })}</span>
          <Line>
            {t("{{ plays }} plays · level {{ level }}", {
              plays: formatNumber(statistics.playcount),
              level: Math.floor(statistics.level),
            })}
          </Line>
        </dd>
      </div>
    </dl>
  );
};

interface LineProps {
  /** The peak rank's line is smaller, and further away. */
  peak?: boolean;
  className?: string;
  children?: ReactNode;
}

/** One line of text, even without any, so that nothing moves when it arrives. What's too long is cut short. */
const Line = ({ peak = false, className = "", children }: LineProps) => (
  <span className={`stat-tile-line${peak ? " stat-tile-peak" : ""} ${className}`}>{children}</span>
);

const PeakRank = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const peak = usePeakRank(choice);
  return (
    <Line peak>
      {peak &&
        t("Best ever #{{ rank }}, {{ date }}", {
          rank: formatNumber(peak.rank),
          date: formatMonth(new Date(peak.time), language, recordsTimeZone),
        })}
    </Line>
  );
};

/** Ranks are better when they're lower. Arrows say which way it went, and only screen readers hear the words. */
const RankChange = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const history = useHistory("rank", choice);
  const change = history ? changeIn(changeDays, history.points) : undefined;
  if (change === undefined) return <Line />;
  if (change === 0) return <Line>{t("No change in {{ days }} days", { days: changeDays })}</Line>;
  const isBetter = change < 0;
  const count = formatNumber(Math.abs(change));
  return (
    <Line className={`stat-tile-change ${isBetter ? "better" : "worse"}`}>
      <span aria-hidden="true">
        {isBetter ? "▲" : "▼"} {t("{{ count }} in {{ days }} days", { count, days: changeDays })}
      </span>
      <span className="sr-only">
        {isBetter
          ? t("Up {{ count }} in {{ days }} days", { count, days: changeDays })
          : t("Down {{ count }} in {{ days }} days", { count, days: changeDays })}
      </span>
    </Line>
  );
};

/** How the pp changed in the last days, and a small line of them. */
const PpChange = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const history = useHistory("pp", choice);
  const days = history ? lastDays(changeDays, history.points) : [];
  const change = history ? changeIn(changeDays, history.points) : undefined;
  const amount = change === undefined ? "" : formatNumber(Math.abs(Math.round(change)));
  return (
    <>
      {change === undefined || change === 0 ? (
        <Line>{change === 0 && t("No change in {{ days }} days", { days: changeDays })}</Line>
      ) : (
        <Line className={`stat-tile-change ${change > 0 ? "better" : "worse"}`}>
          {t("{{ pp }}pp in {{ days }} days", { pp: `${change > 0 ? "+" : "−"}${amount}`, days: changeDays })}
        </Line>
      )}
      <Sparkline values={days} />
    </>
  );
};

const PpPlaceholder = () => (
  <>
    <Line />
    <span className="stat-tile-sparkline" />
  </>
);

/** The pp of the last days, as a line without anything else. */
const Sparkline = ({ values }: { values: readonly { time: number; value: number }[] }) => {
  const first = values[0];
  const last = values.at(-1);
  if (!first || !last || values.length < 2) return <span className="stat-tile-sparkline" />;
  const { place } = placeValues(
    values.map(({ value }) => value),
    "pp",
  );
  const times = { min: first.time, max: last.time };
  const points = values.map(({ time, value }) => ({ x: placeTime(time, times), y: place(value) }));
  return (
    <svg className="stat-tile-sparkline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={linePath(points)} />
    </svg>
  );
};
