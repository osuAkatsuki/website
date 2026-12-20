import type { ReactNode } from "react";
import { coverUrl } from "#/domain/urls";

interface BeatmapPictureProps {
  beatmapsetId: number;
  /** What's on top of it. */
  children?: ReactNode;
}

/** A beatmap's darkened picture. */
export const BeatmapPicture = ({ beatmapsetId, children }: BeatmapPictureProps) => (
  <div
    className="map-image"
    style={{
      backgroundImage: `linear-gradient(rgb(0 0 0 / 70%), rgb(0 0 0 / 70%)), url("${coverUrl(beatmapsetId, "list")}")`,
    }}
  >
    {children}
  </div>
);
