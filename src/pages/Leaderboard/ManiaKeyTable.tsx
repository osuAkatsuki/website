import { type LeaderboardChoice, playersPerPage } from "#/api/leaderboard";
import { EmptyState } from "#/components/EmptyState";
import { Pagination } from "#/components/Pagination";
import { RankCell } from "#/components/RankCell";
import { formatNumber, formatPercent } from "#/domain/format";
import type { RankedKeyCount } from "#/domain/modes";
import { useI18n } from "#/i18n/I18n";
import { useManiaKeyLeaderboard } from "#/queries/leaderboard";
import { PlayerName } from "./PlayerName";
import type { RankingTableProps } from "./ranking";
import "#/styles/ranking-table.css";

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
      <table className="ranking-table">
        <thead>
          <tr>
            <th scope="col" className="ranking-rank">
              {t("Rank")}
            </th>
            <th scope="col" className="ranking-name">
              {t("Player")}
            </th>
            <th scope="col" className="ranking-wide">
              {t("Accuracy")}
            </th>
            <th scope="col" className="ranking-sorted">
              {t("Performance")}
            </th>
          </tr>
        </thead>
        <tbody {...shown}>
          {players.map((player, index) => (
            // With the rank, so that nobody's row slides to another place if they're also on the next page.
            <tr key={`${first + index} ${player.id}`}>
              <RankCell rank={first + index} />
              <PlayerName player={player} accuracy={player.accuracy} choice={choice} keys={keys} />
              <td className="ranking-wide">{formatPercent(player.accuracy)}</td>
              <td className="ranking-sorted">
                <span className="ranking-value">{formatNumber(player.pp)}pp</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={chosenPage} hasNext={players.length === playersPerPage} linkTo={linkToPage} />
    </>
  );
};
