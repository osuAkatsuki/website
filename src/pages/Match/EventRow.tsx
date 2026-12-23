import { Link } from "@tanstack/react-router";
import type { MatchEvent } from "#/api/matches";
import { RichText, useI18n } from "#/i18n/I18n";
import { Clock } from "./Clock";
import "./EventRow.css";

interface Look {
  colour: "green" | "yellow";
  icons: readonly string[];
}

const looks: Partial<Record<string, Look>> = {
  MATCH_CREATION: { colour: "green", icons: ["fa-solid fa-plus"] },
  MATCH_USER_JOIN: { colour: "green", icons: ["fa-solid fa-arrow-right", "fa-regular fa-circle"] },
  MATCH_HOST_ASSIGNMENT: { colour: "green", icons: ["fa-solid fa-exchange-alt"] },
  MATCH_USER_LEFT: { colour: "yellow", icons: ["fa-solid fa-arrow-left", "fa-regular fa-circle"] },
  MATCH_DISBAND: { colour: "yellow", icons: ["fa-solid fa-times"] },
};

/** Something other than a game, such as a player joining. */
export const EventRow = ({ event }: { event: MatchEvent }) => {
  const look = looks[event.type];
  return (
    <div className="event-container">
      <Clock time={event.timestamp} />
      {look && (
        <div className={`event-icon-${look.colour}`}>
          {look.icons.map((icon) => (
            <i key={icon} className={icon} />
          ))}
        </div>
      )}
      <div>
        <Description {...event} />
      </div>
    </div>
  );
};

const Description = ({ type, user }: MatchEvent) => {
  const { t } = useI18n();
  const player = user && (
    <Link to="/u/$user" params={{ user: String(user.id) }}>
      {user.username}
    </Link>
  );
  switch (type) {
    case "MATCH_CREATION":
      return <RichText text="{{ player }} created the match" values={{ player }} />;
    case "MATCH_USER_JOIN":
      return <RichText text="{{ player }} joined the match" values={{ player }} />;
    case "MATCH_HOST_ASSIGNMENT":
      return <RichText text="{{ player }} became the host" values={{ player }} />;
    case "MATCH_USER_LEFT":
      return <RichText text="{{ player }} left the match" values={{ player }} />;
    case "MATCH_DISBAND":
      return t("the match was disbanded");
    default:
      return t("unknown event");
  }
};
