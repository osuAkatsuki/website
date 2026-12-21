import type { ReactNode } from "react";
import "#/styles/stat-tiles.css";

interface StatTileLineProps {
  className?: string;
  /** It arrives later, so it's cut short instead of taking a second line, which would move the page. */
  late?: boolean;
  children?: ReactNode;
}

/** A detail below a tile's number. It's as high as a line even without a text, so that nothing moves when it arrives. */
export const StatTileLine = ({ className = "", late = false, children }: StatTileLineProps) => (
  <span className={`stat-tile-line${late ? " late" : ""} ${className}`}>{children}</span>
);
