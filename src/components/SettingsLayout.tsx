import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { SessionUser } from "#/api/session";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { Content } from "./Content";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/fields.css";
import "./SettingsLayout.css";

interface SettingsLayoutProps {
  title: string;
  player: SessionUser;
  children: ReactNode;
}

/** A settings page: the menu with all of them, and next to it what's on this one, in cards. */
export const SettingsLayout = ({ title, player, children }: SettingsLayoutProps) => (
  <Content>
    <div className="hero-section">
      <div className="hero-content">
        <h1 className="page-title">{title}</h1>
      </div>
    </div>
    <div className="homepage-main settings-main">
      <SettingsMenu player={player} />
      <div className="settings-content home-fields">{children}</div>
    </div>
  </Content>
);

const SettingsMenu = ({ player }: { player: SessionUser }) => {
  const { t } = useI18n();
  return (
    <nav className="info-card settings-menu" aria-label={t("Settings")}>
      <MenuLink to="/settings">{t("Profile")}</MenuLink>
      {player.may_have_userpage ? (
        <MenuLink to="/settings/userpage">{t("Userpage")}</MenuLink>
      ) : (
        <span
          className="settings-link settings-locked"
          title={t("Your userpage privileges have been revoked by an Administrator.")}
        >
          {t("Userpage")}
        </span>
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
  <Link to={to} className="settings-link" activeOptions={{ exact: true }}>
    {children}
  </Link>
);
