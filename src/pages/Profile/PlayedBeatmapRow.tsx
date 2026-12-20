import { Link } from "@tanstack/react-router";
import type { PlayedBeatmap } from "#/api/playerScores";
import { BeatmapPicture } from "./BeatmapPicture";
import "./ScoreRow.css";

export const PlayedBeatmapRow = ({ played: { beatmap, playcount } }: { played: PlayedBeatmap }) => (
  <div className="map-single">
    <div className="map-content1">
      <div className="map-data">
        <BeatmapPicture beatmapsetId={beatmap.beatmapset_id} />
        <div className="map-title-block">
          <div className="map-title">
            <Link
              className="beatmap-link"
              to="/b/$beatmapId"
              params={{ beatmapId: String(beatmap.beatmap_id) }}
            >
              {beatmap.song_name}
            </Link>
          </div>
        </div>
      </div>
    </div>
    <div className="map-content2">
      <div className="score-details">
        <div className="score-details_right-block">
          <div className="score-details_pp-block">
            <div className="map-pp">
              <i className="fa-solid fa-play" /> <b>{playcount}</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);
