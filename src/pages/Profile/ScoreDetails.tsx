import { Link } from "@tanstack/react-router";
import type { PlayerScore, PlaysChoice } from "#/api/playerScores";
import { Dialog } from "#/components/Dialog";
import { Fact } from "#/components/Fact";
import { ModBadges } from "#/components/ModBadges";
import { useTimeZone } from "#/components/useTimeZone";
import { formatNumber, formatPercent } from "#/domain/format";
import { type Mode, modeNames } from "#/domain/modes";
import { modsOf, scoreMultiplier } from "#/domain/mods";
import { isBest } from "#/domain/scores";
import { formatExactTime } from "#/domain/time";
import { replayUrl } from "#/domain/urls";
import { type I18n, useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { PinButton } from "./PinButton";
import "#/styles/buttons.css";
import "#/styles/cards.css";
import "#/styles/facts.css";
import "./ScoreDetails.css";

interface ScoreDetailsProps {
  score: PlayerScore;
  /** Whose score it is, and in which leaderboards. */
  choice: PlaysChoice;
  onClose: () => void;
}

/** Everything about a score, in a popup, with its replay. Players can pin their own scores there. */
export const ScoreDetails = ({ score, choice, onClose }: ScoreDetailsProps) => {
  const { t, language } = useI18n();
  const timeZone = useTimeZone();
  const viewer = useSession();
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
    <Dialog label={t("Score details")} look="home" onClose={onClose}>
      <h2 className="page-heading score-details-beatmap">
        <Link to="/b/$beatmapId" params={{ beatmapId: String(beatmap.beatmap_id) }}>
          {beatmap.song_name}
        </Link>
      </h2>
      <dl className="facts score-details-facts">
        <Fact name={t("PP")}>{formatNumber(score.pp)}</Fact>
        <Fact name={t("Points")}>{formatNumber(score.score)}</Fact>
        <Fact name={t("Accuracy")}>{formatPercent(score.accuracy)}</Fact>
        <Fact name={t("Max combo")}>
          {formatNumber(score.max_combo)}/{formatNumber(beatmap.max_combo)}
          {score.full_combo && ` ${t("(full combo)")}`}
        </Fact>
        {hitNames(mode, t).map((name, index) => (
          <Fact key={name} name={name}>
            {formatNumber(hits[index] ?? 0)}
          </Fact>
        ))}
        {score.mods !== 0 && (
          <Fact name={t("Mods")}>
            <ModBadges mods={score.mods} mode={mode} /> {multiplier !== undefined && `${multiplier}x`}
          </Fact>
        )}
        <Fact name={t("Ranked?")}>{isBest(score.completed) ? t("Yes") : t("No")}</Fact>
        <Fact name={t("Mode")}>{modeNames[mode]}</Fact>
        <Fact name={t("Achieved")}>{formatExactTime(new Date(score.time), language, timeZone)}</Fact>
      </dl>
      <div className="score-details-actions">
        <a href={replayUrl(score.id)} className="btn-primary btn-small">
          <i className="fa-solid fa-download" aria-hidden="true" />
          {t("Download Replay")}
        </a>
        {viewer?.id === choice.playerId && <PinButton score={score} choice={choice} onDone={onClose} />}
      </div>
    </Dialog>
  );
};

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
