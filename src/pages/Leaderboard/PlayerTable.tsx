import { type LeaderboardChoice, type LeaderboardPlayer, playersPerPage } from "#/api/leaderboard";
import { Pagination } from "#/components/Pagination";
import { RankCell } from "#/components/RankCell";
import { RankChange } from "#/components/RankChange";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useLeaderboard } from "#/queries/leaderboard";
import { CompactScore } from "./CompactScore";
import { PlayerName } from "./PlayerName";
import type { RankingTableProps } from "./ranking";
import "#/styles/ranking-table.css";

/** A page of the leaderboard of players. The column that it's sorted by is the last. */
export const PlayerTable = ({
  choice,
  chosenPage,
  linkToPage,
  shown,
}: RankingTableProps<LeaderboardChoice>) => {
  const { t } = useI18n();
  const players = useLeaderboard(choice);
  const byScore = choice.sort === "score";
  const first = (choice.page - 1) * playersPerPage + 1;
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
              {t("Playcount")}
            </th>
            <th scope="col" className="ranking-wide">
              {t("Accuracy")}
            </th>
            <th scope="col" className="ranking-wide">
              {byScore ? t("Performance") : t("Score")}
            </th>
            <th scope="col" className="ranking-sorted">
              {byScore ? t("Score") : t("Performance")}
            </th>
          </tr>
        </thead>
        <tbody {...shown}>
          {players.map((player, index) => (
            // With the rank, so that nobody's row slides to another place if they're also on the next page.
            <PlayerRow
              key={`${first + index} ${player.id}`}
              player={player}
              rank={first + index}
              choice={choice}
            />
          ))}
        </tbody>
      </table>
      <Pagination page={chosenPage} hasNext={players.length === playersPerPage} linkTo={linkToPage} />
    </>
  );
};

interface PlayerRowProps {
  player: LeaderboardPlayer;
  rank: number;
  choice: LeaderboardChoice;
}

const PlayerRow = ({ player, rank, choice }: PlayerRowProps) => {
  const { t } = useI18n();
  const { chosen_mode: stats } = player;
  const pp = `${formatNumber(stats.pp)}pp`;
  const score = <CompactScore score={stats.ranked_score} />;
  // It comes from the score, so it's under it.
  const level = (
    <span className="ranking-level">{t("lv. {{ level }}", { level: String(Math.floor(stats.level)) })}</span>
  );
  const byScore = choice.sort === "score";
  const places = (player.rank_30_days_ago ?? rank) - rank;
  return (
    <tr>
      <RankCell rank={rank}>{places !== 0 && <RankChange short places={places} days={30} />}</RankCell>
      <PlayerName player={player} accuracy={stats.accuracy} choice={choice} />
      <td className="ranking-wide">{formatNumber(stats.playcount)}</td>
      <td className="ranking-wide">{formatPercent(stats.accuracy)}</td>
      <td className="ranking-wide">
        {byScore ? (
          pp
        ) : (
          <>
            {score}
            {level}
          </>
        )}
      </td>
      <td className="ranking-sorted">
        <span className="ranking-value">{byScore ? score : pp}</span>
        {byScore && level}
      </td>
    </tr>
  );
};
