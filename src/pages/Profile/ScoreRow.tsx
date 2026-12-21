import type { PlayerScore, PlaysChoice } from "#/api/playerScores";
import { ModBadges } from "#/components/ModBadges";
import { RankCell } from "#/components/RankCell";
import { TimeAgo } from "#/components/TimeAgo";
import { formatNumber, formatPercent } from "#/domain/format";
import { gradeOf } from "#/domain/grades";
import { isPassed } from "#/domain/scores";
import { useI18n } from "#/i18n/I18n";
import { BeatmapName } from "./BeatmapName";
import { PinButton } from "./PinButton";

interface ScoreRowProps {
  score: PlayerScore;
  /** Its place in the list, if it has one. */
  place: number | undefined;
  /** The leaderboards that it can be pinned in, if the one who looks at it can pin it. */
  pinnedFor: PlaysChoice | undefined;
  onOpen: (score: PlayerScore) => void;
}

/** A score. A click anywhere but on its links opens everything about it. */
export const ScoreRow = ({ score, place, pinnedFor, onOpen }: ScoreRowProps) => {
  const { t } = useI18n();
  const { beatmap, play_mode: mode } = score;
  const grade = gradeOf(mode, { ...score, passed: isPassed(score.completed) });
  const open = () => {
    onOpen(score);
  };
  return (
    // Keyboards have a button for it in the first cell, which only shows up when it has the focus.
    <tr
      className={`profile-score${isPassed(score.completed) ? "" : " failed"}`}
      onClick={(event) => {
        const isOnControl = event.target instanceof Element && event.target.closest("a, button");
        if (!isOnControl) open();
      }}
    >
      {place !== undefined && <RankCell rank={place} />}
      <th scope="row" className="ranking-name profile-score-name">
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
        <button type="button" className="profile-score-open" onClick={open}>
          {t("Score details")}
        </button>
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
        {score.pp === 0 ? (
          // Such as on beatmaps that are loved
          <>
            <span className="ranking-value">{formatNumber(score.score)}</span>
            <span className="ranking-level">{t("Points")}</span>
          </>
        ) : (
          <span className="ranking-value">{formatNumber(Math.round(score.pp))}pp</span>
        )}
      </td>
      {pinnedFor && (
        <td className="profile-score-pin">
          <PinButton score={score} choice={pinnedFor} />
        </td>
      )}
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
