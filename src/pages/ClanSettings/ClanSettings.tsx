import { useI18n } from "#/i18n/I18n";
import { useOwnClan } from "#/queries/clans";
import { ClanForm } from "./ClanForm";
import { ClanImages } from "./ClanImages";
import { ClanInvite } from "./ClanInvite";
import { ClanMembers } from "./ClanMembers";

export const ClanSettings = () => {
  const { t } = useI18n();
  const clan = useOwnClan();
  return clan ? (
    <>
      <section className="info-card">
        <h2>{t("Clan Settings")}</h2>
        <ClanForm clan={clan} />
      </section>
      <ClanImages clan={clan} />
      <section className="info-card">
        <h2>{t("Invite")}</h2>
        <ClanInvite invite={clan.invite} />
      </section>
      <ClanMembers clanId={clan.id} />
    </>
  ) : (
    <p className="info-card">
      {t("You haven't joined a clan yet, or you aren't the owner of your current one.")}
    </p>
  );
};
