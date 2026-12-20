import { Link } from "@tanstack/react-router";
import { Dialog } from "#/components/Dialog";
import { PlayerCard } from "#/components/PlayerCard";
import { premiumBadge } from "#/domain/badges";
import { useI18n } from "#/i18n/I18n";
import { useLaterBadgeMembers } from "#/queries/badges";

/** Some of the players with Akatsuki+. */
export const PremiumMembers = ({ onClose }: { onClose: () => void }) => {
  const { t } = useI18n();
  const members = useLaterBadgeMembers(premiumBadge);
  return (
    <Dialog label={t("Special thanks")} onClose={onClose}>
      <h2 className="ui header" style={{ margin: "0 0 1.5rem" }}>
        {t("These players help to keep Akatsuki running. Thank you!")}
      </h2>
      <div className="ui two column center aligned stackable grid" aria-busy={!members}>
        {members?.map((player) => (
          <PlayerCard key={player.id} player={player} />
        ))}
      </div>
      <div className="centered">
        <br />
        <br />
        <b>{t("Do you want to be in this list?")}</b>
        <br />
        <Link to="/premium">
          <b>{t("Become an Akatsuki+ member!")}</b>
        </Link>
        <br />
        <i>{t("(It comes with a few more perks)")}</i>
      </div>
    </Dialog>
  );
};
