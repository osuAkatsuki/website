import { Link } from "@tanstack/react-router";
import { Dialog } from "#/components/Dialog";
import { PlayerCard } from "#/components/PlayerCard";
import { premiumBadge } from "#/domain/badges";
import { useI18n } from "#/i18n/I18n";
import { useLaterBadgeMembers } from "#/queries/badges";
import "#/styles/cards.css";
import "#/styles/player-cards.css";
import "./PremiumMembers.css";

/** Some of the players with Akatsuki+. */
export const PremiumMembers = ({ onClose }: { onClose: () => void }) => {
  const { t } = useI18n();
  const members = useLaterBadgeMembers(premiumBadge);
  return (
    <Dialog label={t("Special thanks")} look="home" onClose={onClose}>
      <h2 className="page-heading">{t("These players help to keep Akatsuki running. Thank you!")}</h2>
      <div className="player-grid" aria-busy={!members}>
        {members?.map((player) => (
          <PlayerCard key={player.id} player={player} />
        ))}
      </div>
      <p className="team-supporters">
        <b>{t("Do you want to be in this list?")}</b>
        <br />
        <Link to="/premium">
          <b>{t("Become an Akatsuki+ member!")}</b>
        </Link>
        <br />
        <i>{t("(It comes with a few more perks)")}</i>
      </p>
    </Dialog>
  );
};
