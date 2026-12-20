import { ScoreAndPp } from "#/components/ScoreAndPp";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useClansByPerformance } from "#/queries/clans";
import { type ClanRankingProps, ClanTable } from "./ClanTable";

export const PerformanceTable = ({ choice, ...table }: ClanRankingProps) => {
  const { t } = useI18n();
  return (
    <ClanTable
      choice={choice}
      {...table}
      clans={useClansByPerformance(choice)}
      identify={(clan) => clan}
      columns={[
        {
          title: t("Performance (Score)"),
          className: "four wide center aligned",
          value: ({ chosen_mode: stats }) => <ScoreAndPp score={stats.ranked_score} pp={stats.pp} />,
        },
        {
          title: t("Accuracy"),
          className: "three wide center aligned",
          value: ({ chosen_mode: stats }) => formatPercent(stats.accuracy),
        },
        {
          title: t("Playcount"),
          className: "three wide right aligned",
          value: ({ chosen_mode: stats }) => formatNumber(stats.playcount),
        },
      ]}
    />
  );
};
