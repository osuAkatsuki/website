import { Link } from "@tanstack/react-router";
import type { ListedPlayer } from "#/api/friends";
import { Flag } from "#/components/Flag";
import { smallAvatarUrl } from "#/domain/urls";
import { FriendButton } from "./FriendButton";
import "#/styles/player-cards.css";

interface FriendCardProps {
  player: ListedPlayer;
  /** Whether the player is in the list because they added whoever is logged in. */
  isFollower: boolean;
}

export const FriendCard = ({ player, isFollower }: FriendCardProps) => {
  const { id, username, country } = player;
  return (
    <div className="player">
      <div className="front">
        <img className="user-avatar" src={smallAvatarUrl(id)} loading="lazy" alt="" />
        <div>
          <Link className="header" to="/u/$user" params={{ user: String(id) }}>
            <Flag country={country} /> <span title={username}>{username}</span>
          </Link>
          <div className="player-action">
            <FriendButton player={player} isFollower={isFollower} />
          </div>
        </div>
      </div>
    </div>
  );
};
