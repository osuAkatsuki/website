import type { ReactNode } from "react";
import { formatNumber } from "#/domain/format";
import type { useShownWhileLoading } from "./useShownWhileLoading";
import "#/styles/ranking-table.css";

interface ColumnSorting {
  /** Undefined if the table isn't sorted by this column. */
  direction: "ascending" | "descending" | undefined;
  onSort: (direction: "ascending" | "descending") => void;
}

interface Column<Row> {
  heading: string;
  cell: (row: Row) => ReactNode;
  /** Small, below the cell's value. */
  note?: (row: Row) => ReactNode;
  /** Makes the heading a button that sorts the table. */
  sorting?: ColumnSorting;
}

/** One between the name and what the table is ranked by. Narrow screens have no room for it. */
export interface MiddleColumn<Row> extends Column<Row> {
  /** Says that narrow screens show its value below the name instead. */
  movesBelowName?: boolean;
  /** Says that it's one of the first to go, in a table with so many columns that they only fit on wide screens. */
  goesFirst?: boolean;
}

interface RankedByColumn<Row> extends Column<Row> {
  /** Below the cell's value on narrow screens, for something from another column. */
  narrowNote?: (row: Row) => ReactNode;
}

interface RankingTableProps<Row> {
  rows: readonly Row[];
  rankOf: (row: Row, index: number) => number;
  rank: { heading: string; note?: (row: Row, rank: number) => ReactNode; sorting?: ColumnSorting };
  name: { heading: string; cell: (row: Row) => ReactNode };
  middle?: readonly MiddleColumn<Row>[];
  rankedBy: RankedByColumn<Row>;
  className?: string;
  /** Says if the rows are still those of the last choice. */
  shown?: ReturnType<typeof useShownWhileLoading>[1];
}

/** A table of what's ranked, such as a leaderboard: the rank, the name, and what it's ranked by as the last column. */
export const RankingTable = <Row extends { id: number | string }>({
  rows,
  rankOf,
  rank,
  name,
  middle = [],
  rankedBy,
  className = "",
  shown,
}: RankingTableProps<Row>) => (
  <table className={`ranking-table ${className}`}>
    <thead>
      <tr>
        <Heading className="ranking-rank" {...rank} />
        <Heading className="ranking-name" heading={name.heading} />
        {middle.map((column) => (
          <Heading key={column.heading} className={middleClass(column)} {...column} />
        ))}
        <Heading className="ranking-sorted" {...rankedBy} />
      </tr>
    </thead>
    <tbody {...shown}>
      {rows.map((row, index) => {
        const place = rankOf(row, index);
        return (
          // With the rank, so that no row slides to another place if it's also on the next page.
          <tr key={`${place} ${row.id}`}>
            {/* The first three have the colours of medals. */}
            <td className="ranking-rank" data-place={place <= 3 ? place : undefined}>
              #{formatNumber(place)}
              {rank.note?.(row, place)}
            </td>
            <th scope="row" className="ranking-name">
              {name.cell(row)}
              <div className="ranking-moved">
                {middle.map(
                  (column) =>
                    column.movesBelowName && (
                      <span
                        key={column.heading}
                        className={column.goesFirst ? "ranking-moves-first" : undefined}
                      >
                        {column.cell(row)}
                      </span>
                    ),
                )}
              </div>
            </th>
            {middle.map((column) => (
              <td key={column.heading} className={middleClass(column)}>
                {column.cell(row)}
                {column.note && <span className="ranking-note">{column.note(row)}</span>}
              </td>
            ))}
            <td className="ranking-sorted">
              <span className="ranking-value">{rankedBy.cell(row)}</span>
              {rankedBy.note && <span className="ranking-note">{rankedBy.note(row)}</span>}
              {rankedBy.narrowNote && <span className="ranking-narrow-note">{rankedBy.narrowNote(row)}</span>}
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

const middleClass = ({ goesFirst }: { goesFirst?: boolean }) =>
  goesFirst ? "ranking-wide ranking-goes-first" : "ranking-wide";

interface HeadingProps {
  className: string;
  heading: string;
  sorting?: ColumnSorting;
}

const Heading = ({ className, heading, sorting }: HeadingProps) => (
  <th scope="col" className={className} aria-sort={sorting?.direction}>
    {sorting ? <SortButton {...sorting}>{heading}</SortButton> : heading}
  </th>
);

const SortButton = ({ direction, onSort, children }: ColumnSorting & { children: string }) => (
  <button
    type="button"
    className="plain"
    onClick={() => {
      onSort(direction === "ascending" ? "descending" : "ascending");
    }}
  >
    {children}
    {direction && (
      <i
        className={`fa-solid ${direction === "ascending" ? "fa-caret-up" : "fa-caret-down"}`}
        aria-hidden="true"
      />
    )}
  </button>
);
