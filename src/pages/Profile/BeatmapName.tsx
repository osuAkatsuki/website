import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { PlayedBeatmap } from "#/api/playerScores";
import { splitSongName } from "#/domain/beatmaps";
import { coverUrl } from "#/domain/urls";
import "#/styles/ranking-table.css";
import "./BeatmapName.css";

interface BeatmapNameProps {
  beatmap: PlayedBeatmap["beatmap"];
  /** What's on its picture, such as a grade. */
  onCover?: ReactNode;
  /** What's below its name, such as mods. */
  children?: ReactNode;
}

/** A beatmap's picture, and its name, which leads to it. Its difficulty is dimmer. */
export const BeatmapName = ({ beatmap, onCover, children }: BeatmapNameProps) => {
  const { song, difficulty } = splitSongName(beatmap.song_name);
  return (
    <div className="ranking-who">
      <span className="beatmap-name-cover">
        <img src={coverUrl(beatmap.beatmapset_id, "list")} alt="" width="72" height="44" loading="lazy" />
        {onCover}
      </span>
      <div className="beatmap-name">
        <Link
          to="/b/$beatmapId"
          params={{ beatmapId: String(beatmap.beatmap_id) }}
          className="ranking-link"
          title={beatmap.song_name}
        >
          {song} {difficulty && <span className="beatmap-name-difficulty">[{difficulty}]</span>}
        </Link>
        {children}
      </div>
    </div>
  );
};
