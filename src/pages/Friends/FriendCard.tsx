import { Link } from "@tanstack/react-router";
import type { ListedPlayer } from "#/api/friends";
import { Flag } from "#/components/Flag";
import { avatarUrl } from "#/domain/urls";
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
    <div className="column">
      <div className="player">
        <div className="front">
          <img className="user-avatar" src={avatarUrl(id)} loading="lazy" alt="" />
          <Link to="/u/$user" params={{ user: String(id) }}>
            <span className="header">
              <Flag country={country} className="new-flag fixed--flag--cards" /> <span>{username}</span>
            </span>
          </Link>
        </div>
        <div className="sub-header">
          <FriendButton player={player} isFollower={isFollower} />
        </div>
      </div>
    </div>
  );
};
