import type { ReactNode } from "react";
import { formatNumber } from "#/domain/format";
import "#/styles/ranking-table.css";

interface RankCellProps {
  rank: number;
  /** What's below the place. */
  children?: ReactNode;
}

/** A place in a leaderboard, such as #1. The first three have the colours of medals. */
export const RankCell = ({ rank, children }: RankCellProps) => (
  <td className="ranking-rank" data-place={rank <= 3 ? rank : undefined}>
    #{formatNumber(rank)}
    {children}
  </td>
);
