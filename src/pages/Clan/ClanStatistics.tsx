import type { CSSProperties } from "react";
import type { ClanStatsChoice, fetchClanStats } from "#/api/clans";
import { ChosenPart } from "#/components/ChosenPart";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useClanStats } from "#/queries/clans";
import "#/styles/stat-tiles.css";

export const ClanStatistics = ({ choice }: { choice: ClanStatsChoice }) => (
  <ChosenPart choice={choice} placeholder={<StatisticsFacts />}>
    {(shown) => <LoadedStatistics choice={shown} />}
  </ChosenPart>
);

const LoadedStatistics = ({ choice }: { choice: ClanStatsChoice }) => (
  <StatisticsFacts statistics={useClanStats(choice)} />
);

interface StatisticsFactsProps {
  /** Without them, it only shows what there will be. */
  statistics?: Awaited<ReturnType<typeof fetchClanStats>>;
}

const StatisticsFacts = ({ statistics }: StatisticsFactsProps) => {
  const { t } = useI18n();
  const show = (value: number | undefined, unit = "") =>
    value === undefined ? "…" : `${formatNumber(value)}${unit}`;
  const rank = statistics?.global_leaderboard_rank;
  const tiles = [
    { title: t("Global Rank"), value: rank === undefined ? "…" : `#${formatNumber(rank)}` },
    {
      title: t("Performance"),
      value: show(statistics?.pp, "pp"),
      detail: { name: t("Total Replays Watched"), value: show(statistics?.replays_watched) },
    },
    {
      title: t("Ranked Score"),
      value: show(statistics?.ranked_score),
      detail: { name: t("Total Score"), value: show(statistics?.total_score) },
    },
    {
      title: t("Total Playcount"),
      value: show(statistics?.playcount),
      detail: { name: t("Total Hits"), value: show(statistics?.total_hits) },
    },
  ];
  return (
    <dl className="stat-tiles clan-tiles" style={{ "--tiles": tiles.length } as CSSProperties}>
      {tiles.map(({ title, value, detail }, index) => (
        <div key={title} className={`stat-tile${index === 0 ? " stat-tile-rank" : ""}`}>
          <dt>{title}</dt>
          <dd>
            <span className="stat-tile-value">{value}</span>
            <span className="stat-tile-line">
              {detail && (
                <>
                  {detail.name} <b>{detail.value}</b>
                </>
              )}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
};
