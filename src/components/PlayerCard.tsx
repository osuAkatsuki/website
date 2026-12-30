import { Link } from "@tanstack/react-router";
import type { AvatarUrls } from "#/api/avatarUrls";
import { useI18n } from "#/i18n/I18n";
import { Flag } from "./Flag";
import { TimeAgo } from "./TimeAgo";
import "#/styles/player-cards.css";

interface PlayerCardProps {
  player: {
    id: number;
    username: string;
    country: string;
    avatar_urls: AvatarUrls;
    registered_on: string;
  };
}

/** A link to a player, with their picture and since when they play here. */
export const PlayerCard = ({ player }: PlayerCardProps) => {
  const { id, username, country, avatar_urls, registered_on } = player;
  const { t } = useI18n();
  return (
    <Link className="player" to="/u/$user" params={{ user: String(id) }}>
      <div className="front">
        <img className="user-avatar" src={avatar_urls.small} loading="lazy" alt="" />
        <div>
          <span className="header">
            <Flag country={country} /> <span title={username}>{username}</span>
          </span>
          <div className="sub-header" title={t("Registered")}>
            <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />{" "}
            <TimeAgo date={new Date(registered_on)} />
          </div>
        </div>
      </div>
    </Link>
  );
};
