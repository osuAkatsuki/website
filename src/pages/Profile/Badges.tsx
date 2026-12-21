import type { Badge, TournamentBadge } from "#/api/profile";
import { iconClasses } from "#/domain/badges";
import { isColour } from "#/domain/colours";
import "./Badges.css";

interface BadgesProps {
  badges: readonly Badge[];
  /** The one that a supporter made for themselves. */
  customBadge: Badge | null;
  tournamentBadges: readonly TournamentBadge[];
}

/** What a player was given: badges with their names, and the pictures of tournaments that they won. */
export const Badges = ({ badges, customBadge, tournamentBadges }: BadgesProps) => {
  const shown = customBadge ? [...badges, customBadge] : badges;
  if (shown.length === 0 && tournamentBadges.length === 0) return null;
  return (
    <ul className="profile-badges">
      {shown.map(({ name, icon, colour }, index) => (
        <li key={index} className="profile-badge">
          <i
            className={`${iconClasses(icon)} icon`}
            aria-hidden="true"
            style={isColour(colour) ? { color: colour } : undefined}
          />
          {name}
        </li>
      ))}
      {tournamentBadges.map(({ name, icon }) => (
        <li key={icon} className="profile-tournament-badge" data-tooltip={name}>
          {/* Like those of osu!, they're all this size. */}
          <img src={icon} alt={name} width="86" height="40" />
        </li>
      ))}
    </ul>
  );
};
