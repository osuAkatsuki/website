import { Link } from "@tanstack/react-router";
import { FlagLink } from "#/components/FlagLink";
import { PlusMark } from "#/components/PlusMark";
import type { ModeChoice, RankedKeyCount } from "#/domain/modes";
import { smallAvatarUrl } from "#/domain/urls";

interface PlayerNameProps {
  player: { id: number; username: string; country: string; privileges: number };
  /** Which leaderboard it's on. */
  choice: ModeChoice;
  keys?: RankedKeyCount;
}

/** Who a row of a leaderboard is about. */
export const PlayerName = ({ player, choice, keys }: PlayerNameProps) => {
  const { id, username, country } = player;
  return (
    <div className="ranking-who">
      <FlagLink country={country} choice={choice} {...(keys && { keys })} flagClassName="ranking-flag" />
      <img src={smallAvatarUrl(id)} alt="" className="ranking-avatar" width="68" height="68" loading="lazy" />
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
    </div>
  );
};
