import { Link } from "@tanstack/react-router";
import type { CSSProperties, ReactNode } from "react";
import type { PlayedBeatmap } from "#/api/playerScores";
import { splitSongName } from "#/domain/beatmaps";
import { coverUrl } from "#/domain/urls";
import "./BeatmapName.css";

interface BeatmapNameProps {
  beatmap: Pick<PlayedBeatmap["beatmap"], "beatmap_id" | "beatmapset_id" | "song_name">;
  /** What's before its picture, such as a grade. */
  before?: ReactNode;
  /** What's below its name, such as mods. */
  children?: ReactNode;
}

/** The mockup's colours for a picture, which are there while it loads, and if it can't be loaded. */
const placeholders = [
  "#3a2448, #26324f",
  "#24384a, #3b2652",
  "#2b2a52, #4a2a44",
  "#2a3a48, #432a52",
  "#41263a, #2a2a50",
] as const;

/** A beatmap's picture, and its name, which leads to it. Its difficulty is dimmer. */
export const BeatmapName = ({ beatmap, before, children }: BeatmapNameProps) => {
  const { song, difficulty } = splitSongName(beatmap.song_name);
  return (
    <div className="beatmap-name-row">
      {before}
      <span
        className="beatmap-name-cover"
        style={
          {
            "--cover": `url("${coverUrl(beatmap.beatmapset_id, "card")}")`,
            "--placeholder": `linear-gradient(135deg, ${placeholders[beatmap.beatmapset_id % placeholders.length]})`,
          } as CSSProperties
        }
      />
      <div className="beatmap-name">
        <Link
          to="/b/$beatmapId"
          params={{ beatmapId: String(beatmap.beatmap_id) }}
          className="beatmap-name-link"
          title={beatmap.song_name}
        >
          {song} {difficulty && <span className="beatmap-name-difficulty">[{difficulty}]</span>}
        </Link>
        {children}
      </div>
    </div>
  );
};
