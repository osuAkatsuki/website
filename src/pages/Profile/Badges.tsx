import type { Badge } from "#/api/profile";
import { EveryIcon } from "#/components/EveryIcon";
import { iconClasses } from "#/domain/badges";
import { isColour } from "#/domain/colours";
import { useI18n } from "#/i18n/I18n";
import "./Badges.css";

interface BadgesProps {
  badges: readonly Badge[];
  /** The one that a supporter made for themselves. */
  customBadge: Badge | null;
}

export const Badges = ({ badges, customBadge }: BadgesProps) => {
  const { t } = useI18n();
  const shown = customBadge ? [...badges, customBadge] : badges;
  return (
    <div className="profile-badges">
      {shown.length === 0 ? (
        t("This user hasn't got any badges!")
      ) : (
        <EveryIcon placeholder={<BadgeList badges={shown.map((badge) => ({ ...badge, icon: "" }))} />}>
          <BadgeList badges={shown} />
        </EveryIcon>
      )}
    </div>
  );
};

const BadgeList = ({ badges }: Pick<BadgesProps, "badges">) =>
  badges.map(({ name, icon, colour }, index) => (
    <div key={index} className="badge" data-tooltip={name}>
      <i
        className={`${iconClasses(icon)} small icon m-less`}
        role="img"
        aria-label={name}
        style={isColour(colour) ? { color: colour } : undefined}
      />
    </div>
  ));
