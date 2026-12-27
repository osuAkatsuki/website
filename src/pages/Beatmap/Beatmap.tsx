import { hashKey } from "@tanstack/react-query";
import type { CSSProperties } from "react";
import type { Beatmapset, BeatmapScoresChoice, Difficulty } from "#/api/beatmaps";
import { ChosenPart } from "#/components/ChosenPart";
import { LoadingRows } from "#/components/Loading";
import { ModeBar } from "#/components/ModeBar";
import { leaderboardModes } from "#/domain/beatmaps";
import { beatmapsetUrl, coverUrl, osuBeatmapUrl, osuDirectUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { BeatmapInfo } from "./BeatmapInfo";
import { PreviewButton } from "./PreviewButton";
import { ScoreTable } from "./ScoreTable";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./Beatmap.css";

interface BeatmapProps {
  set: Beatmapset;
  /** The one of the beatmapset that was chosen. */
  difficulty: Difficulty;
  scoresChoice: BeatmapScoresChoice;
}

export const Beatmap = ({ set, difficulty, scoresChoice }: BeatmapProps) => {
  const { t } = useI18n();
  // Browsers load the picture again when it was changed.
  const cover = `${coverUrl(set.id)}?${Date.parse(set.updated_at) / 1000}` as const;
  return (
    <>
      <div className="hero-section beatmap-hero" style={{ "--cover": `url("${cover}")` } as CSSProperties}>
        <div className="hero-content">
          <h1 className="page-title">
            <span className="beatmap-artist">{set.artist}</span> {set.title}
          </h1>
          <div className="hero-buttons hero-buttons-row beatmap-buttons">
            <a href={osuDirectUrl(set.id)} className="btn-primary">
              <i className="fa-solid fa-download" aria-hidden="true" />
              {t("osu!direct")}
            </a>
            <a href={beatmapsetUrl(set.id)} className="btn-secondary">
              <i className="fa-solid fa-download" aria-hidden="true" />
              {t("Download")}
            </a>
            <PreviewButton key={set.id} beatmapsetId={set.id} />
            <a
              href={osuBeatmapUrl(difficulty.beatmap_id)}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <img
                className="osu-logo"
                src="/static/images/logos/osu-logo.png"
                alt=""
                width={20}
                height={20}
              />
              {t("View on osu!")}
            </a>
          </div>
        </div>
      </div>
      <div className="homepage-main beatmap-main">
        <BeatmapInfo set={set} difficulty={difficulty} />
        {/* Beatmaps for mania are only played in mania, and only in vanilla. */}
        {difficulty.mode !== 3 && (
          <ModeBar
            chosen={scoresChoice}
            modes={leaderboardModes(difficulty.mode)}
            linkTo={({ mode, variant }) => ({
              to: "/b/$beatmapId",
              params: { beatmapId: String(scoresChoice.beatmapId) },
              search: { mode, rx: variant },
            })}
          />
        )}
        <section className="info-card beatmap-scores">
          <ChosenPart
            choice={{ ...scoresChoice, maxCombo: difficulty.max_combo }}
            placeholder={<LoadingRows rows={12} />}
          >
            {({ maxCombo, ...shown }) => (
              <ScoreTable key={hashKey([shown])} choice={shown} maxCombo={maxCombo} />
            )}
          </ChosenPart>
        </section>
      </div>
    </>
  );
};
