import { type CSSProperties, Suspense } from "react";
import { iconClasses } from "#/domain/badges";
import playerIcons from "#/styles/player-icons.css?url";

interface PlayerIconProps {
  /** The classes as they were entered, such as "fa-solid fa-heart" or "angle double right". */
  entered: string;
  className?: string;
  style?: CSSProperties | undefined;
}

/**
 * An icon that players or our staff chose, which can be any solid one of Font Awesome. Pages only have the icons that
 * our own code uses, so this loads the styles for all of them. The rest of the page doesn't wait for it, and browsers
 * only load the parts of the font that they need.
 */
export const PlayerIcon = ({ entered, className = "", style }: PlayerIconProps) => (
  <Suspense
    fallback={<i className={`player-icon ${className}`} style={{ width: "1em" }} aria-hidden="true" />}
  >
    <link rel="stylesheet" href={playerIcons} precedence="player-icons" />
    <i className={`player-icon ${iconClasses(entered)} ${className}`} style={style} aria-hidden="true" />
  </Suspense>
);
