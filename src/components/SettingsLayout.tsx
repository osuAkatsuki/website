import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { SessionUser } from "#/api/session";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { Content } from "./Content";

interface SettingsLayoutProps {
  title: string;
  player: SessionUser;
  children: ReactNode;
}

/** A settings page: the menu with all of them, and next to it what's on this one. */
export const SettingsLayout = ({ title, player, children }: SettingsLayoutProps) => (
  <Content heading={{ title, picture: "settings" }}>
    <div className="ui container">
      <div className="ui stackable grid">
        <div className="four wide column">
          <SettingsMenu player={player} />
        </div>
        <div className="twelve wide column">{children}</div>
      </div>
    </div>
  </Content>
);

const SettingsMenu = ({ player }: { player: SessionUser }) => {
  const { t } = useI18n();
  return (
    <nav className="ui fluid vertical menu" aria-label={t("Settings")}>
      <MenuLink to="/settings">{t("Profile")}</MenuLink>
      {player.may_have_userpage ? (
        <MenuLink to="/settings/userpage">{t("Userpage")}</MenuLink>
      ) : (
        <div
          className="item"
          style={{ color: "#c0c0c0" }}
          title={t("Your userpage privileges have been revoked by an Administrator.")}
        >
          {t("Userpage")}
        </div>
      )}
      <MenuLink to="/settings/avatar">{t("Avatar")}</MenuLink>
      <MenuLink to="/settings/password">{t("Email & Password")}</MenuLink>
      <MenuLink to="/settings/connections">{t("Connections")}</MenuLink>
      <MenuLink to="/settings/data">{t("Your data")}</MenuLink>
      {player.clan_id === 0 && <MenuLink to="/clans/create">{t("Create a clan")}</MenuLink>}
      {player.owns_clan && <MenuLink to="/settings/clansettings">{t("Clan settings")}</MenuLink>}
      <MenuLink to="/settings/username">{t("Edit username")}</MenuLink>
      {may(player, "haveProfileBackground") && (
        <MenuLink to="/settings/profbackground">{t("Edit profile background")}</MenuLink>
      )}
    </nav>
  );
};

const MenuLink = ({ to, children }: { to: NonNullable<LinkProps["to"]>; children: string }) => (
  <Link to={to} className="item" activeOptions={{ exact: true }}>
    {children}
  </Link>
);
