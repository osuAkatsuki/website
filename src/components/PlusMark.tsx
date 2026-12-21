import { may } from "#/domain/privileges";
import "./PlusMark.css";

/** A small plus after the name of players with Akatsuki+. Others have nothing there. */
export const PlusMark = ({ player }: { player: { privileges: number } }) =>
  may(player, "havePlusMark") && (
    <span className="plus-mark" role="img" aria-label="Akatsuki+" title="Akatsuki+">
      +
    </span>
  );
