import type { ClanStatsChoice, fetchClanStats } from "#/api/clans";
import { ChosenPart } from "#/components/ChosenPart";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useClanStats } from "#/queries/clans";

export const ClanStatistics = ({ choice }: { choice: ClanStatsChoice }) => (
  <ChosenPart choice={choice} placeholder={<StatisticsTable />}>
    {(shown) => <LoadedStatistics choice={shown} />}
  </ChosenPart>
);

const LoadedStatistics = ({ choice }: { choice: ClanStatsChoice }) => (
  <StatisticsTable statistics={useClanStats(choice)} />
);

interface StatisticsTableProps {
  /** Without them, the table only shows what there will be. */
  statistics?: Awaited<ReturnType<typeof fetchClanStats>>;
}

const StatisticsTable = ({ statistics }: StatisticsTableProps) => {
  const { t } = useI18n();
  const rows = [
    { title: t("Global Rank"), value: statistics?.global_leaderboard_rank },
    { title: t("Performance"), value: statistics?.pp, unit: "pp" },
    { title: t("Ranked Score"), value: statistics?.ranked_score },
    { title: t("Total Score"), value: statistics?.total_score },
    { title: t("Total Playcount"), value: statistics?.playcount },
    { title: t("Total Replays Watched"), value: statistics?.replays_watched },
    { title: t("Total Hits"), value: statistics?.total_hits },
  ];
  return (
    <table className="ui very basic two column compact table nopad">
      <tbody>
        {rows.map(({ title, value, unit = "" }) => (
          <tr key={title}>
            <td>
              <b>{title}</b>
            </td>
            <td className="right aligned">{value === undefined ? "…" : `${formatNumber(value)}${unit}`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
