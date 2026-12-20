import { SettingsLayout } from "#/components/SettingsLayout";
import { useI18n } from "#/i18n/I18n";
import { useOwnClan } from "#/queries/clans";
import { usePlayer } from "#/queries/session";
import { ClanForm } from "./ClanForm";
import { ClanInvite } from "./ClanInvite";
import { ClanMembers } from "./ClanMembers";
import "./ClanSettings.css";

export const ClanSettings = () => {
  const { t } = useI18n();
  const clan = useOwnClan();
  return (
    <SettingsLayout title={t("Clan Settings")} player={usePlayer()}>
      <div className="ui segment">
        {clan ? (
          <>
            <h2 className="clan-heading">{t("Clan Settings")}</h2>
            <ClanForm clan={clan} />
            <br />
            <h2 className="clan-heading">{t("Invite")}</h2>
            <ClanInvite invite={clan.invite} />
            <ClanMembers clanId={clan.id} />
          </>
        ) : (
          <span style={{ fontSize: "16px" }}>
            {t("You haven't joined a clan yet, or you aren't the owner of your current one.")}
          </span>
        )}
      </div>
    </SettingsLayout>
  );
};
