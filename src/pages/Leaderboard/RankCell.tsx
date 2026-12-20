import { formatNumber } from "#/domain/format";

/** A place in a leaderboard, such as #1. The first three have the colours of medals. */
export const RankCell = ({ rank }: { rank: number }) => (
  <td className="ranking-rank" data-place={rank <= 3 ? rank : undefined}>
    #{formatNumber(rank)}
  </td>
);
