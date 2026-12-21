import type { ClanStatsChoice, fetchClanStats } from "#/api/clans";
import { ChosenPart } from "#/components/ChosenPart";
import { Fact } from "#/components/Fact";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useClanStats } from "#/queries/clans";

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
    <dl className="facts clan-facts">
      {rows.map(({ title, value, unit = "" }) => (
        <Fact key={title} name={title}>
          {value === undefined ? "…" : `${formatNumber(value)}${unit}`}
        </Fact>
      ))}
    </dl>
  );
};
