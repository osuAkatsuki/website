import { useState } from "react";
import type { Badge, TournamentBadge } from "#/api/profile";
import { MilestoneLabel } from "#/components/MilestoneLabel";
import { iconClasses, premiumBadge } from "#/domain/badges";
import { isColour } from "#/domain/colours";
import { useI18n } from "#/i18n/I18n";
import "#/styles/player-icons.css";
import "./Badges.css";

/** So that the header doesn't fill up. The others are behind a button. */
const shownAtFirst = 4;

interface BadgesProps {
  badges: readonly Badge[];
  /** How many months of Akatsuki+ were bought for the player in total, which its badge shows */
  monthsOfPremium: number;
  /** The one that a supporter made for themselves. */
  customBadge: Badge | null;
  tournamentBadges: readonly TournamentBadge[];
}

/**
 * What a player was given: badges with their names, and the pictures of tournaments that they won. Four of them at first,
 * and a button with how many more there are, which shows them.
 */
export const Badges = ({ badges, monthsOfPremium, customBadge, tournamentBadges }: BadgesProps) => {
  const { t } = useI18n();
  const [showAll, setShowAll] = useState(false);
  const all = [
    ...(customBadge ? [...badges, customBadge] : badges).map(({ id, name, icon, colour }, index) => (
      <li key={`badge ${index}`} className="profile-badge">
        <i
          className={`player-icon ${iconClasses(icon)}`}
          aria-hidden="true"
          style={isColour(colour) ? { color: colour } : undefined}
        />
        {name}
        {id === premiumBadge && <MilestoneLabel months={monthsOfPremium} />}
      </li>
    )),
    ...tournamentBadges.map(({ name, icon }) => (
      <li key={icon} className="profile-tournament-badge" data-tooltip={name}>
        {/* Like those of osu!, they're all this size. */}
        <img src={icon} alt={name} width="86" height="40" />
      </li>
    )),
  ];
  if (all.length === 0) return null;
  const hidden = showAll ? 0 : Math.max(all.length - shownAtFirst, 0);
  return (
    <ul className="profile-badges">
      {all.slice(0, all.length - hidden)}
      {hidden > 0 && (
        <li>
          <button
            type="button"
            className="profile-badge profile-badges-more"
            aria-label={t("Show {{ count }} more badges", { count: hidden })}
            onClick={() => {
              setShowAll(true);
            }}
          >
            +{hidden}
          </button>
        </li>
      )}
    </ul>
  );
};
