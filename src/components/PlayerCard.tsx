import { Link } from "@tanstack/react-router";
import { avatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { Flag } from "./Flag";
import { TimeAgo } from "./TimeAgo";
import "#/styles/player-cards.css";

interface PlayerCardProps {
  player: { id: number; username: string; country: string; registered_on: string };
}

/** A link to a player, with their picture and since when they play here. */
export const PlayerCard = ({ player: { id, username, country, registered_on } }: PlayerCardProps) => {
  const { t } = useI18n();
  return (
    <div className="column">
      <Link className="player" to="/u/$user" params={{ user: String(id) }}>
        <div className="front">
          <img className="user-avatar" src={avatarUrl(id)} loading="lazy" alt="" />
          <div>
            <span className="header">
              <Flag country={country} className="new-flag fixed--flag--cards" /> <span>{username}</span>
            </span>
            <div className="sub-header" title={t("Registered")}>
              <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />{" "}
              <TimeAgo date={new Date(registered_on)} />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};
