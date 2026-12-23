import { type LeaderboardChoice, type LeaderboardPlayer, playersPerPage } from "#/api/leaderboard";
import { Pagination } from "#/components/Pagination";
import { RankChange } from "#/components/RankChange";
import { RankingTable } from "#/components/RankingTable";
import { formatNumber, formatPercent } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useLeaderboard } from "#/queries/leaderboard";
import { CompactScore } from "./CompactScore";
import { PlayerName } from "./PlayerName";
import type { RankingTableProps } from "./ranking";

/** A page of the leaderboard of players. The column that it's sorted by is the last. */
export const PlayerTable = ({
  choice,
  chosenPage,
  linkToPage,
  shown,
}: RankingTableProps<LeaderboardChoice>) => {
  const { t } = useI18n();
  const players = useLeaderboard(choice);
  const first = (choice.page - 1) * playersPerPage + 1;

  const performance = {
    heading: t("Performance"),
    cell: ({ chosen_mode: { pp } }: LeaderboardPlayer) => `${formatNumber(pp)}pp`,
  };
  const score = {
    heading: t("Score"),
    cell: ({ chosen_mode }: LeaderboardPlayer) => <CompactScore score={chosen_mode.ranked_score} />,
    // It comes from the score, so it's under it.
    note: ({ chosen_mode }: LeaderboardPlayer) =>
      t("lv. {{ level }}", { level: String(Math.floor(chosen_mode.level)) }),
  };
  const [rankedBy, other] = choice.sort === "score" ? [score, performance] : [performance, score];

  return (
    <>
      <RankingTable
        shown={shown}
        rows={players}
        rankOf={(_, index) => first + index}
        rank={{
          heading: t("Rank"),
          note: ({ rank_30_days_ago }, rank) => {
            const places = (rank_30_days_ago ?? rank) - rank;
            return places !== 0 && <RankChange short places={places} days={30} />;
          },
        }}
        name={{
          heading: t("Player"),
          cell: (player) => <PlayerName player={player} choice={choice} />,
        }}
        middle={[
          { heading: t("Playcount"), cell: ({ chosen_mode }) => formatNumber(chosen_mode.playcount) },
          {
            heading: t("Accuracy"),
            cell: ({ chosen_mode }) => formatPercent(chosen_mode.accuracy),
            movesBelowName: true,
          },
          other,
        ]}
        rankedBy={rankedBy}
      />
      <Pagination page={chosenPage} hasNext={players.length === playersPerPage} linkTo={linkToPage} />
    </>
  );
};
