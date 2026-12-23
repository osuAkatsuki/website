import { type LeaderboardChoice, playersPerPage } from "#/api/leaderboard";
import { EmptyState } from "#/components/EmptyState";
import { Pagination } from "#/components/Pagination";
import { RankingTable } from "#/components/RankingTable";
import { formatNumber, formatPercent } from "#/domain/format";
import type { RankedKeyCount } from "#/domain/modes";
import { useI18n } from "#/i18n/I18n";
import { useManiaKeyLeaderboard } from "#/queries/leaderboard";
import { PlayerName } from "./PlayerName";
import type { RankingTableProps } from "./ranking";

interface ManiaKeyTableProps extends RankingTableProps<LeaderboardChoice> {
  keys: RankedKeyCount;
}

/** A page of the mania players with the most pp on beatmaps with so many keys. */
export const ManiaKeyTable = ({ keys, choice, chosenPage, linkToPage, shown }: ManiaKeyTableProps) => {
  const { t } = useI18n();
  const players = useManiaKeyLeaderboard({ ...choice, keys });
  const first = (choice.page - 1) * playersPerPage + 1;
  if (players.length === 0 && choice.page === 1) {
    return (
      <div {...shown}>
        <EmptyState title={t("No scores yet")} />
      </div>
    );
  }
  return (
    <>
      <RankingTable
        shown={shown}
        rows={players}
        rankOf={(_, index) => first + index}
        rank={{ heading: t("Rank") }}
        name={{
          heading: t("Player"),
          cell: (player) => <PlayerName player={player} choice={choice} keys={keys} />,
        }}
        middle={[
          { heading: t("Accuracy"), cell: ({ accuracy }) => formatPercent(accuracy), movesBelowName: true },
        ]}
        rankedBy={{ heading: t("Performance"), cell: ({ pp }) => `${formatNumber(pp)}pp` }}
      />
      <Pagination page={chosenPage} hasNext={players.length === playersPerPage} linkTo={linkToPage} />
    </>
  );
};
