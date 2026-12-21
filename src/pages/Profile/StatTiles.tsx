import type { HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { type Profile, statisticsOf } from "#/api/profile";
import { ChosenPart } from "#/components/ChosenPart";
import { Flag } from "#/components/Flag";
import { useTimeZone } from "#/components/useTimeZone";
import { changeIn } from "#/domain/chart";
import { daysHoursMinutes, formatNumber, formatPercent } from "#/domain/format";
import { formatDay } from "#/domain/time";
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
  const rank = (value: number | null) => (value === null ? t("N/A") : `#${formatNumber(value)}`);
  return (
    <dl className="stat-tiles">
      <div className="info-card stat-tile stat-tile-rank">
        <dt>{t("Global rank")}</dt>
        <dd>
          <span className="stat-tile-value profile-rank">{rank(statistics.global_leaderboard_rank)}</span>
          <span className="stat-tile-line">
            <Flag country={profile.country} className="stat-tile-flag" />
            {t("Country rank")} <b>{rank(statistics.country_leaderboard_rank)}</b>
          </span>
          <Change kind="rank" choice={choice} />
          <span className="stat-tile-line">{t("Peak global rank")}</span>
          <ChosenPart
            choice={choice}
            placeholder={<span className="stat-tile-line peak-rank">…</span>}
            failed={
              <span className="stat-tile-line peak-rank">
                <b>{t("N/A")}</b>
              </span>
            }
          >
            {(shown) => <PeakRank choice={shown} />}
          </ChosenPart>
        </dd>
      </div>
      <div className="info-card stat-tile">
        <dt>{t("Performance")}</dt>
        <dd>
          <span className="stat-tile-value">{formatNumber(Math.round(statistics.pp))}pp</span>
          <Change kind="pp" choice={choice} />
        </dd>
      </div>
      <div className="info-card stat-tile">
        <dt>{t("Accuracy")}</dt>
        <dd>
          <span className="stat-tile-value">{formatPercent(statistics.accuracy)}</span>
          <span className="stat-tile-line">
            {t("Max combo")} <b>{formatNumber(statistics.max_combo)}x</b>
          </span>
        </dd>
      </div>
      <div className="info-card stat-tile">
        <dt>{t("Playtime")}</dt>
        <dd>
          <span className="stat-tile-value">
            {t("{{ days }}d {{ hours }}h {{ minutes }}m", daysHoursMinutes(statistics.playtime))}
          </span>
          <span className="stat-tile-line">
            {t("Playcount")} <b>{formatNumber(statistics.playcount)}</b>
          </span>
        </dd>
      </div>
    </dl>
  );
};

const PeakRank = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const timeZone = useTimeZone();
  const peak = usePeakRank(choice);
  return (
    <span className="stat-tile-line peak-rank">
      {peak ? (
        <>
          <b>#{formatNumber(peak.rank)}</b> {formatDay(new Date(peak.time), language, timeZone)}
        </>
      ) : (
        <b>{t("N/A")}</b>
      )}
    </span>
  );
};

/** How the rank or the pp changed in the last days. It's empty if nobody knows, but as high. */
const Change = ({ kind, choice }: { kind: HistoryKind; choice: PlaysChoice }) => (
  <ChosenPart
    choice={choice}
    placeholder={<span className="stat-tile-line" />}
    failed={<span className="stat-tile-line" />}
  >
    {(shown) => <LoadedChange kind={kind} choice={shown} />}
  </ChosenPart>
);

const LoadedChange = ({ kind, choice }: { kind: HistoryKind; choice: PlaysChoice }) => {
  const { t } = useI18n();
  const history = useHistory(kind, choice);
  const change = history ? changeIn(changeDays, history.points) : undefined;
  if (change === undefined) return <span className="stat-tile-line" />;
  if (change === 0) {
    return <span className="stat-tile-line">{t("No change in {{ days }} days", { days: changeDays })}</span>;
  }
  // Ranks are better when they're lower.
  const isBetter = kind === "rank" ? change < 0 : change > 0;
  const amount = formatNumber(Math.abs(Math.round(change)));
  const texts = {
    rank: isBetter
      ? t("Up {{ count }} in {{ days }} days", { count: amount, days: changeDays })
      : t("Down {{ count }} in {{ days }} days", { count: amount, days: changeDays }),
    pp: t("{{ pp }}pp in {{ days }} days", { pp: `${isBetter ? "+" : "−"}${amount}`, days: changeDays }),
  };
  return (
    <span className={`stat-tile-line stat-tile-change ${isBetter ? "better" : "worse"}`}>
      <i className={`fa-solid ${isBetter ? "fa-caret-up" : "fa-caret-down"}`} aria-hidden="true" />
      {texts[kind]}
    </span>
  );
};
