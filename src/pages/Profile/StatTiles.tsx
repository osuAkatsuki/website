import { Link } from "@tanstack/react-router";
import { useId } from "react";
import type { HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { type Profile, statisticsOf } from "#/api/profile";
import { ChosenPart } from "#/components/ChosenPart";
import { StatTile } from "#/components/StatTile";
import { StatTileLine } from "#/components/StatTileLine";
import { countryName, isKnownCountry } from "#/domain/countries";
import { daysHoursMinutes, formatNumber, formatPercent } from "#/domain/format";
import { changeIn } from "#/domain/history";
import { formatMonth, recordsTimeZone } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { useHistory, usePeakRank } from "#/queries/playerHistory";

/** The days that the change of the rank and the pp is about. */
const changeDays = 30;

interface StatTilesProps {
  profile: Profile;
  choice: PlaysChoice;
  /** Whose history is shown below the tiles */
  kind: HistoryKind;
  onChooseKind: (kind: HistoryKind) => void;
}

/** The numbers that matter the most, with how they changed. The rank and the pp choose whose history is shown. */
export const StatTiles = ({ profile, choice, kind, onChooseKind }: StatTilesProps) => {
  const { t, language } = useI18n();
  const countryTile = useId();
  const statistics = statisticsOf(profile, choice.mode, choice.variant);
  const rank = statistics.global_leaderboard_rank;
  const countryRank = statistics.country_leaderboard_rank;
  const { days, hours, minutes } = daysHoursMinutes(statistics.playtime);
  const playTime =
    days > 0
      ? t("{{ days }}d {{ hours }}h", { days, hours })
      : t("{{ hours }}h {{ minutes }}m", { hours, minutes });
  return (
    <dl className="stat-tiles">
      <StatTile
        name={t("Global rank")}
        value={rank === null ? t("N/A") : `#${formatNumber(rank)}`}
        active={kind === "rank"}
        cover={<ShowHistory kind="rank" name={t("Global rank")} chosen={kind} onChoose={onChooseKind} />}
      >
        <ChosenPart choice={choice} placeholder={<StatTileLine />} failed={<StatTileLine />}>
          {(shown) => <RankChange choice={shown} />}
        </ChosenPart>
        <ChosenPart choice={choice} placeholder={<StatTileLine />} failed={<StatTileLine />}>
          {(shown) => <PeakRank choice={shown} />}
        </ChosenPart>
      </StatTile>
      <StatTile
        name={t("Performance")}
        value={`${formatNumber(Math.round(statistics.pp))}pp`}
        active={kind === "pp"}
        cover={<ShowHistory kind="pp" name={t("Performance")} chosen={kind} onChoose={onChooseKind} />}
      >
        <ChosenPart choice={choice} placeholder={<StatTileLine />} failed={<StatTileLine />}>
          {(shown) => <PpChange choice={shown} />}
        </ChosenPart>
      </StatTile>
      {isKnownCountry(profile.country) && (
        <StatTile
          id={countryTile}
          name={t("Country rank")}
          value={countryRank === null ? t("N/A") : `#${formatNumber(countryRank)}`}
          cover={
            <Link
              to="/leaderboard"
              search={{ mode: choice.mode, rx: choice.variant, country: profile.country.toLowerCase() }}
              className="stat-tile-cover"
              aria-labelledby={`${countryTile}-name ${countryTile}-value ${countryTile}-country`}
            />
          }
        >
          <StatTileLine>
            <span id={`${countryTile}-country`}>{countryName(profile.country, language)}</span>
          </StatTileLine>
        </StatTile>
      )}
      <StatTile name={t("Accuracy")} value={formatPercent(statistics.accuracy)}>
        <StatTileLine>
          {t("Max combo {{ combo }}", { combo: `${formatNumber(statistics.max_combo)}x` })}
        </StatTileLine>
      </StatTile>
      <StatTile name={t("Play time")} value={playTime}>
        <StatTileLine>
          {t("{{ plays }} plays · level {{ level }}", {
            plays: formatNumber(statistics.playcount),
            level: Math.floor(statistics.level),
          })}
        </StatTileLine>
      </StatTile>
    </dl>
  );
};

interface ShowHistoryProps {
  kind: HistoryKind;
  name: string;
  chosen: HistoryKind;
  onChoose: (kind: HistoryKind) => void;
}

/** Covers a tile, so that a click anywhere on it shows its history. */
const ShowHistory = ({ kind, name, chosen, onChoose }: ShowHistoryProps) => (
  <button
    type="button"
    className="stat-tile-cover"
    aria-label={name}
    aria-pressed={kind === chosen}
    onClick={() => {
      onChoose(kind);
    }}
  />
);

const PeakRank = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const peak = usePeakRank(choice);
  return (
    <StatTileLine late>
      {peak &&
        t("Best ever #{{ rank }}, {{ date }}", {
          rank: formatNumber(peak.rank),
          date: formatMonth(new Date(peak.time), language, recordsTimeZone),
        })}
    </StatTileLine>
  );
};

/** Ranks are better when they're lower. Arrows say which way it went, and only screen readers hear the words. */
const RankChange = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const history = useHistory("rank", choice);
  const change = history ? changeIn(changeDays, history.points) : undefined;
  if (change === undefined) return <StatTileLine />;
  if (change === 0)
    return <StatTileLine late>{t("No change in {{ days }} days", { days: changeDays })}</StatTileLine>;
  const isBetter = change < 0;
  const count = formatNumber(Math.abs(change));
  return (
    <StatTileLine late className={`stat-tile-change ${isBetter ? "better" : "worse"}`}>
      <span aria-hidden="true">
        {isBetter ? "▲" : "▼"} {t("{{ count }} in {{ days }} days", { count, days: changeDays })}
      </span>
      <span className="sr-only">
        {isBetter
          ? t("Up {{ count }} in {{ days }} days", { count, days: changeDays })
          : t("Down {{ count }} in {{ days }} days", { count, days: changeDays })}
      </span>
    </StatTileLine>
  );
};

/** How the pp changed in the last days. */
const PpChange = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const history = useHistory("pp", choice);
  const change = history ? changeIn(changeDays, history.points) : undefined;
  if (change === undefined) return <StatTileLine />;
  if (change === 0)
    return <StatTileLine late>{t("No change in {{ days }} days", { days: changeDays })}</StatTileLine>;
  const amount = formatNumber(Math.abs(Math.round(change)));
  return (
    <StatTileLine late className={`stat-tile-change ${change > 0 ? "better" : "worse"}`}>
      {t("{{ pp }}pp in {{ days }} days", { pp: `${change > 0 ? "+" : "−"}${amount}`, days: changeDays })}
    </StatTileLine>
  );
};
