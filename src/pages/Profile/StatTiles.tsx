import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import { type Profile, statisticsOf } from "#/api/profile";
import { ChosenPart } from "#/components/ChosenPart";
import { countryName, isKnownCountry } from "#/domain/countries";
import { daysHoursMinutes, formatNumber, formatPercent } from "#/domain/format";
import { changeIn } from "#/domain/history";
import { formatMonth, recordsTimeZone } from "#/domain/time";
import { useI18n } from "#/i18n/I18n";
import { useHistory, usePeakRank } from "#/queries/playerHistory";
import "#/styles/stat-tiles.css";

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
  const statistics = statisticsOf(profile, choice.mode, choice.variant);
  const rank = statistics.global_leaderboard_rank;
  const countryRank = statistics.country_leaderboard_rank;
  const { days, hours } = daysHoursMinutes(statistics.playtime);
  return (
    <dl className="stat-tiles">
      <div className={`stat-tile stat-tile-rank${kind === "rank" ? " active" : ""}`}>
        <dt>{t("Global rank")}</dt>
        <dd>
          <ShowHistory kind="rank" name={t("Global rank")} chosen={kind} onChoose={onChooseKind} />
          <span className="stat-tile-value profile-rank">
            {rank === null ? t("N/A") : `#${formatNumber(rank)}`}
          </span>
          <ChosenPart choice={choice} placeholder={<Line />} failed={<Line />}>
            {(shown) => <RankChange choice={shown} />}
          </ChosenPart>
          <ChosenPart choice={choice} placeholder={<Line />} failed={<Line />}>
            {(shown) => <PeakRank choice={shown} />}
          </ChosenPart>
        </dd>
      </div>
      <div className={`stat-tile${kind === "pp" ? " active" : ""}`}>
        <dt>{t("Performance")}</dt>
        <dd>
          <ShowHistory kind="pp" name={t("Performance")} chosen={kind} onChoose={onChooseKind} />
          <span className="stat-tile-value">{formatNumber(Math.round(statistics.pp))}pp</span>
          <ChosenPart choice={choice} placeholder={<Line />} failed={<Line />}>
            {(shown) => <PpChange choice={shown} />}
          </ChosenPart>
        </dd>
      </div>
      {isKnownCountry(profile.country) && (
        <div className="stat-tile">
          <dt>{t("Country rank")}</dt>
          <dd>
            <Link
              to="/leaderboard"
              search={{ mode: choice.mode, rx: choice.variant, country: profile.country.toLowerCase() }}
              className="stat-tile-cover"
              aria-label={countryName(profile.country, language)}
            />
            <span className="stat-tile-value">
              {countryRank === null ? t("N/A") : `#${formatNumber(countryRank)}`}
            </span>
            <Line>{countryName(profile.country, language)}</Line>
          </dd>
        </div>
      )}
      <div className="stat-tile">
        <dt>{t("Accuracy")}</dt>
        <dd>
          <span className="stat-tile-value">{formatPercent(statistics.accuracy)}</span>
          <Line>{t("Max combo {{ combo }}", { combo: `${formatNumber(statistics.max_combo)}x` })}</Line>
        </dd>
      </div>
      <div className="stat-tile">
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

interface LineProps {
  className?: string;
  children?: ReactNode;
}

/** One line of text, even without any, so that nothing moves when it arrives. What's too long is cut short. */
const Line = ({ className = "", children }: LineProps) => (
  <span className={`stat-tile-line ${className}`}>{children}</span>
);

const PeakRank = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const peak = usePeakRank(choice);
  return (
    <Line>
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

/** How the pp changed in the last days. */
const PpChange = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const history = useHistory("pp", choice);
  const change = history ? changeIn(changeDays, history.points) : undefined;
  const amount = change === undefined ? "" : formatNumber(Math.abs(Math.round(change)));
  if (change === undefined) return <Line />;
  if (change === 0) return <Line>{t("No change in {{ days }} days", { days: changeDays })}</Line>;
  return (
    <Line className={`stat-tile-change ${change > 0 ? "better" : "worse"}`}>
      {t("{{ pp }}pp in {{ days }} days", { pp: `${change > 0 ? "+" : "−"}${amount}`, days: changeDays })}
    </Line>
  );
};
