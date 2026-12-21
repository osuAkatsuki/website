import type { PlayerScore } from "#/api/playerScores";
import { ModBadges } from "#/components/ModBadges";
import { RankCell } from "#/components/RankCell";
import { TimeAgo } from "#/components/TimeAgo";
import { formatNumber, formatPercent } from "#/domain/format";
import { gradeOf } from "#/domain/grades";
import { isPassed } from "#/domain/scores";
import { useI18n } from "#/i18n/I18n";
import { BeatmapName } from "./BeatmapName";

interface ScoreRowProps {
  score: PlayerScore;
  /** Its place in the list, if it has one. */
  place: number | undefined;
  onOpen: (score: PlayerScore) => void;
}

/** A score. A click anywhere but on its links opens everything about it. */
export const ScoreRow = ({ score, place, onOpen }: ScoreRowProps) => {
  const { t } = useI18n();
  const { beatmap, play_mode: mode } = score;
  const grade = gradeOf(mode, { ...score, passed: isPassed(score.completed) });
  const open = () => {
    onOpen(score);
  };
  return (
    // Its last button does the same, also with a keyboard and on phones.
    <tr
      className="profile-score"
      onClick={(event) => {
        const isOnControl = event.target instanceof Element && event.target.closest("a, button");
        if (!isOnControl) open();
      }}
    >
      {place !== undefined && <RankCell rank={place} />}
      <th scope="row" className="ranking-name">
        <BeatmapName
          beatmap={beatmap}
          onCover={<span className={`profile-score-grade rank-${grade}`}>{grade.replace("HD", "")}</span>}
        >
          <ModBadges mods={score.mods} mode={mode} />
          <span className="ranking-detail profile-score-detail">
            <span>{formatPercent(score.accuracy)}</span>
            <Misses score={score} />
            <TimeAgo date={new Date(score.time)} short />
          </span>
        </BeatmapName>
      </th>
      <td className="ranking-wide">
        {formatPercent(score.accuracy)}
        <span className="ranking-level">{formatNumber(score.max_combo)}x</span>
      </td>
      <td className="ranking-wide">
        <Misses score={score} />
      </td>
      <td className="ranking-wide">
        <TimeAgo date={new Date(score.time)} short />
      </td>
      <td className="ranking-sorted">
        <span className="ranking-value">
          {score.pp === 0 ? formatNumber(score.score) : `${formatNumber(Math.round(score.pp))}pp`}
        </span>
      </td>
      <td className="profile-score-more">
        <button type="button" className="plain" aria-label={t("Score details")} onClick={open}>
          <i className="fa-solid fa-ellipsis" aria-hidden="true" />
        </button>
      </td>
    </tr>
  );
};

/** It's what osu! calls a full combo, in every language. */
const fullCombo = "FC";

/** FC for a full combo. */
const Misses = ({ score }: { score: PlayerScore }) => {
  const { t } = useI18n();
  if (score.full_combo) return <span className="profile-score-fc">{fullCombo}</span>;
  return (
    <span className={`profile-score-misses${score.count_miss > 0 ? " missed" : ""}`}>
      <i className="fa-solid fa-xmark" aria-hidden="true" />
      {formatNumber(score.count_miss)}
      <span className="sr-only"> {t("Misses")}</span>
    </span>
  );
};
