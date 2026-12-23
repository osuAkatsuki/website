import { Link } from "@tanstack/react-router";
import { FlagLink } from "#/components/FlagLink";
import { PlusMark } from "#/components/PlusMark";
import { formatPercent } from "#/domain/format";
import type { ModeChoice, RankedKeyCount } from "#/domain/modes";
import { avatarUrl } from "#/domain/urls";
import "#/styles/ranking-table.css";

interface PlayerNameProps {
  player: { id: number; username: string; country: string; privileges: number };
  accuracy: number;
  /** Which leaderboard it's on. */
  choice: ModeChoice;
  keys?: RankedKeyCount;
}

/** The cell with who a row of a leaderboard is about. */
export const PlayerName = ({ player, accuracy, choice, keys }: PlayerNameProps) => {
  const { id, username, country } = player;
  return (
    <th scope="row" className="ranking-name">
      <div className="ranking-who">
        <FlagLink country={country} choice={choice} {...(keys && { keys })} flagClassName="ranking-flag" />
        <img src={avatarUrl(id)} alt="" className="ranking-avatar" width="68" height="68" loading="lazy" />
        <div>
          <div className="ranking-player">
            <Link
              to="/u/$user"
              params={{ user: String(id) }}
              search={{ mode: choice.mode, rx: choice.variant }}
              className="ranking-link"
            >
              {username}
            </Link>
            <PlusMark player={player} />
          </div>
          {/* Phones have no room for the column. */}
          <span className="ranking-detail">{formatPercent(accuracy)}</span>
        </div>
      </div>
    </th>
  );
};
