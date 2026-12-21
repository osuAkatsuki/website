import type { ReactNode } from "react";
import "#/styles/stat-tiles.css";

interface StatTileProps {
  /** For a cover that is called what the tile says: the name gets this with `-name`, and the value with `-value`. */
  id?: string;
  name: string;
  value: ReactNode;
  /** A button or a link over the whole tile, with the class `stat-tile-cover` */
  cover?: ReactNode;
  /** Whether what's below the tiles is about this one */
  active?: boolean;
  /** Each a `StatTileLine` */
  children?: ReactNode;
}

/** One of the numbers that matter the most, in a `<dl className="stat-tiles">`. The first is the biggest. */
export const StatTile = ({ id, name, value, cover, active = false, children }: StatTileProps) => (
  <div className={`stat-tile${active ? " active" : ""}`}>
    <dt id={id && `${id}-name`}>{name}</dt>
    <dd>
      {cover}
      <span id={id && `${id}-value`} className="stat-tile-value">
        {value}
      </span>
      {children}
    </dd>
  </div>
);
