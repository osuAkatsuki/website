import { Link } from "@tanstack/react-router";
import type { MatchGame } from "#/api/matches";
import { ModBadges } from "#/components/ModBadges";
import { hasTeams } from "#/domain/matches";
import { modeNames, modeOfStatsMode } from "#/domain/modes";
import { coverUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { Clock } from "./Clock";
import { PlayerScore } from "./PlayerScore";
import { TeamResult } from "./TeamResult";
import "#/styles/cards.css";
import "./Game.css";

/** A beatmap that was played in a match, and how the players did. */
export const Game = ({ game, running }: { game: MatchGame; running: boolean }) => (
  <section className="info-card match-game">
    <GameHeader game={game} running={running} />
    <div className="scores-container">
      <Scores game={game} running={running} />
    </div>
  </section>
);

const GameHeader = ({ game, running }: { game: MatchGame; running: boolean }) => {
  const { t } = useI18n();
  const { beatmap } = game;
  const mode = modeOfStatsMode(game.mode);
  const scoring = [t("Score"), t("Accuracy"), t("Combo"), t("Score V2")][game.scoring_type] ?? "";
  const teamMode = [t("Head-to-Head"), t("Tag Co-op"), t("Team VS"), t("Tag Team VS")][game.team_type];

  return (
    <Link to="/b/$beatmapId" params={{ beatmapId: String(beatmap.id) }} className="game-header">
      <img className="game-image" src={coverUrl(beatmap.beatmapset_id)} loading="lazy" alt="" />
      <div className="game-header-top-text">
        <div className="shadow-text">
          <Clock time={game.start_time} />
          {game.end_time && (
            <>
              {" - "}
              <Clock time={game.end_time} />
            </>
          )}
          {running && ` - ${t("Game in progress")}`}
        </div>
        <div className="shadow-text">{modeNames[mode]}</div>
        <div className="shadow-text">{t("Highest {{ scoring }}", { scoring })}</div>
      </div>
      <div className="game-header-map-text">
        <div className="game-header-map-title">
          <div className="shadow-text">
            {beatmap.title} [{beatmap.version}]
          </div>
        </div>
        <div className="game-header-map-artist">
          <div className="shadow-text">{beatmap.artist}</div>
        </div>
      </div>
      <div className="game-header-mods">
        <div className="shadow-text">
          <ModBadges mods={game.mods ?? 0} mode={mode} />
        </div>
      </div>
      <div className="game-header-team-type">
        <div className="shadow-text">{teamMode}</div>
      </div>
    </Link>
  );
};

const Scores = ({ game, running }: { game: MatchGame; running: boolean }) => {
  const { t } = useI18n();
  if (running) {
    return (
      <div className="match-progress">
        <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
        {t("Game still in progress")}
      </div>
    );
  }
  if (!game.scores) return <div className="match-progress">{t("No scores for this game!")}</div>;
  return (
    <>
      {game.scores.map((score) => (
        <PlayerScore
          key={score.id}
          score={score}
          mode={modeOfStatsMode(game.mode)}
          scoring={game.scoring_type}
        />
      ))}
      {hasTeams(game.team_type) && <TeamResult scoring={game.scoring_type} scores={game.scores} />}
    </>
  );
};
