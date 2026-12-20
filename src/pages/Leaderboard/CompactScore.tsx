import { formatCompact, formatNumber } from "#/domain/format";

/** A score in short, such as 120.9B. The whole number is there on hover, and for screen readers. */
export const CompactScore = ({ score }: { score: number }) => (
  <span title={formatNumber(score)}>
    <span aria-hidden="true">{formatCompact(score)}</span>
    <span className="sr-only">{formatNumber(score)}</span>
  </span>
);
