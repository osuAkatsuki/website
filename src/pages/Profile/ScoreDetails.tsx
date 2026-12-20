import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { PlayerScore } from "#/api/playerScores";
import { Dialog } from "#/components/Dialog";
import { ModBadges } from "#/components/ModBadges";
import { useTimeZone } from "#/components/useTimeZone";
import { formatNumber } from "#/domain/format";
import { type Mode, modeNames } from "#/domain/modes";
import { modsOf, scoreMultiplier } from "#/domain/mods";
import { isBest } from "#/domain/scores";
import { formatExactTime } from "#/domain/time";
import { replayUrl } from "#/domain/urls";
import { type I18n, useI18n } from "#/i18n/I18n";
import "./ScoreDetails.css";

interface ScoreDetailsProps {
  score: PlayerScore;
  onClose: () => void;
}

/** Everything about a score, in a popup. */
export const ScoreDetails = ({ score, onClose }: ScoreDetailsProps) => {
  const { t, language } = useI18n();
  const timeZone = useTimeZone();
  const { beatmap, play_mode: mode } = score;
  const hits = [
    score.count_300,
    score.count_100,
    score.count_50,
    score.count_geki,
    score.count_katu,
    score.count_miss,
  ];
  const multiplier = scoreMultiplier(modsOf(score.mods), mode);

  return (
    <Dialog label={t("Score details")} onClose={onClose}>
      <table className="ui definition table">
        <tbody>
          <Row name={t("Points")}>{formatNumber(score.score)}</Row>
          <Row name={t("PP")}>{formatNumber(score.pp)}</Row>
          <Row name={t("Beatmap")}>
            <Link to="/b/$beatmapId" params={{ beatmapId: String(beatmap.beatmap_id) }}>
              {beatmap.song_name}
            </Link>
          </Row>
          <Row name={t("Accuracy")}>{score.accuracy}%</Row>
          <Row name={t("Max combo")}>
            {formatNumber(score.max_combo)}/{formatNumber(beatmap.max_combo)}
            {score.full_combo && ` ${t("(full combo)")}`}
          </Row>
          {score.mods !== 0 && (
            <Row name={t("Mods")}>
              <ModBadges mods={score.mods} mode={mode} /> {multiplier !== undefined && `${multiplier}x`}
            </Row>
          )}
          {hitNames(mode, t).map((name, index) => (
            <Row key={name} name={name}>
              {hits[index]}
            </Row>
          ))}
          <Row name={t("Ranked?")}>{isBest(score.completed) ? t("Yes") : t("No")}</Row>
          <Row name={t("Achieved")}>{formatExactTime(new Date(score.time), language, timeZone)}</Row>
          <Row name={t("Mode")}>{modeNames[mode]}</Row>
          <Row name={t("File")}>
            <a href={replayUrl(score.id)}>{t("Replay")}</a>
          </Row>
        </tbody>
      </table>
    </Dialog>
  );
};

const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <tr>
    <td>{name}</td>
    <td>{children}</td>
  </tr>
);

/** What 300s, 100s, 50s, gekis, katus and misses are called in a mode. */
const hitNames = (mode: Mode, t: I18n["t"]): string[] => {
  switch (mode) {
    case 0:
      return ["300s", "100s", "50s", t("Gekis"), t("Katus"), t("Misses")];
    case 1:
      return [t("GREATs"), t("GOODs"), "50s", t("GREATs (Gekis)"), t("GOODs (Katus)"), t("Misses")];
    case 2:
      return [
        t("Fruits (300s)"),
        t("Ticks (100s)"),
        t("Droplets"),
        t("Gekis"),
        t("Droplet misses"),
        t("Misses"),
      ];
    case 3:
      return ["300s", "200s", "50s", t("Max 300s"), "100s", t("Misses")];
  }
};
