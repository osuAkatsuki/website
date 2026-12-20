import type { PlayerScore, PlaysChoice } from "#/api/playerScores";
import { ModBadges } from "#/components/ModBadges";
import { TimeAgo } from "#/components/TimeAgo";
import { formatNumber, formatPercent } from "#/domain/format";
import { gradeOf } from "#/domain/grades";
import { isPassed } from "#/domain/scores";
import { replayUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { BeatmapPicture } from "./BeatmapPicture";
import { PinButton } from "./PinButton";
import "#/styles/grades.css";
import "./ScoreRow.css";

interface ScoreRowProps {
  score: PlayerScore;
  choice: PlaysChoice;
  onOpen: (score: PlayerScore) => void;
}

export const ScoreRow = ({ score, choice, onOpen }: ScoreRowProps) => {
  const { t } = useI18n();
  const viewer = useSession();
  const { beatmap, play_mode: mode } = score;
  const grade = gradeOf(mode, { ...score, passed: isPassed(score.completed) });
  const open = () => {
    onOpen(score);
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- the last button in it does the same
    <div
      className={`map-single clickable complete-${score.completed}`}
      onClick={(event) => {
        const isOnControl = event.target instanceof Element && event.target.closest("a, button");
        if (!isOnControl) open();
      }}
    >
      <div className="map-content1">
        <div className="map-data">
          <BeatmapPicture beatmapsetId={beatmap.beatmapset_id}>
            <div className={`map-grade rank-${grade}`}>{grade.replace("HD", "")}</div>
          </BeatmapPicture>
          <div className="map-title-block">
            <div className="map-title">{beatmap.song_name}</div>
            <div className="play-stats">
              {formatNumber(score.score)} / {formatNumber(score.max_combo)}x{" "}
              <ModBadges mods={score.mods} mode={mode} />
            </div>
            <div className="map-date">
              <TimeAgo date={new Date(score.time)} />
            </div>
          </div>
        </div>
      </div>
      <div className="map-content2">
        <div className="score-details">
          <div className="score-details_right-block">
            <div className="score-details_pp-block">
              <div className="map-pp">
                {score.pp === 0 ? formatNumber(score.score) : `${formatNumber(Math.round(score.pp))}pp`}
              </div>
              <div className="map-acc">
                {t("accuracy")}:&nbsp;<b>{formatPercent(score.accuracy)}</b>
              </div>
            </div>
            <div className="score-actions">
              <a href={replayUrl(score.id)} title={t("Download Replay")} aria-label={t("Download Replay")}>
                <i className="fa-solid fa-download icon" />
              </a>
              {viewer?.id === choice.playerId && <PinButton score={score} choice={choice} />}
            </div>
            <button type="button" className="plain" aria-label={t("Score details")} onClick={open}>
              <i className="angle right icon" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
