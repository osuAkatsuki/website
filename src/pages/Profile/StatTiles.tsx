import { Link } from "@tanstack/react-router";
import { useId } from "react";
import type { HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { type ManiaKeyRank, type Profile, statisticsOf } from "#/api/profile";
import { ChosenPart } from "#/components/ChosenPart";
import { RankChange } from "#/components/RankChange";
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
  const keyRanks = choice.mode === 3 ? (profile.mania_key_ranks ?? []) : [];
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
          {(shown) => <RankHistoryChange choice={shown} />}
        </ChosenPart>
        <ChosenPart choice={choice} placeholder={<StatTileLine />} failed={<StatTileLine />}>
          {(shown) => <PeakRank choice={shown} />}
        </ChosenPart>
        <KeyRanks ranks={keyRanks} of="global_rank" />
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
          <KeyRanks ranks={keyRanks} of="country_rank" />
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

interface KeyRanksProps {
  ranks: readonly ManiaKeyRank[];
  of: "global_rank" | "country_rank";
}

/** The player's places on the leaderboards of 4K and 7K, such as "4K #2 · 7K #1", or nothing without any. */
const KeyRanks = ({ ranks, of }: KeyRanksProps) =>
  ranks.length > 0 && (
    <StatTileLine>
      {ranks.map((rank) => `${rank.key_count}K #${formatNumber(rank[of])}`).join(" · ")}
    </StatTileLine>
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

const RankHistoryChange = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const history = useHistory("rank", choice);
  const change = history ? changeIn(changeDays, history.points) : undefined;
  if (change === undefined) return <StatTileLine />;
  return (
    <StatTileLine late>
      {change === 0 ? (
        t("No change in {{ days }} days", { days: changeDays })
      ) : (
        // Ranks are better when they're lower.
        <RankChange places={-change} days={changeDays} />
      )}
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
