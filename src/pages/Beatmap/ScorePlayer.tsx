import { Link } from "@tanstack/react-router";
import type { BeatmapScore, BeatmapScoresChoice } from "#/api/beatmaps";
import { Flag } from "#/components/Flag";
import { PlusMark } from "#/components/PlusMark";

/** Who set a score on a beatmap. */
export const ScorePlayer = ({
  player,
  choice,
}: {
  player: BeatmapScore["user"];
  choice: BeatmapScoresChoice;
}) => (
  <div className="ranking-who">
    <Flag country={player.country} className="ranking-flag" />
    <div className="ranking-player">
      <Link
        to="/u/$user"
        params={{ user: String(player.id) }}
        search={{ mode: choice.mode, rx: choice.variant }}
        className="ranking-link"
      >
        {player.username}
      </Link>
      <PlusMark player={player} />
    </div>
  </div>
);
