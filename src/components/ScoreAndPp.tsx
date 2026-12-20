import { formatNumber } from "#/domain/format";

interface ScoreAndPpProps {
  score: number;
  pp: number;
  /** Which of them matters more. It's always the score if there's no pp. */
  scoreFirst?: boolean;
}

/** What a place in a ranking is for, such as "18,486pp (1,364,769,382)". */
export const ScoreAndPp = ({ score, pp, scoreFirst = false }: ScoreAndPpProps) => {
  const formattedScore = formatNumber(score);
  const formattedPp = `${formatNumber(pp)}pp`;
  if (pp === 0) return <b>{formattedScore}</b>;
  const [first, second] = scoreFirst ? [formattedScore, formattedPp] : [formattedPp, formattedScore];
  return (
    <>
      <b>{first}</b> ({second})
    </>
  );
};
