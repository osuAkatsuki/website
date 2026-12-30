import { Link, type LinkProps, useRouterState } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef } from "react";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { usePlayer } from "#/queries/session";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/tabs.css";
import "./SettingsLayout.css";

interface SettingsLayoutProps {
  title: string;
  children: ReactNode;
}

/**
 * What's around every settings page: its title, and the menu with all of them. The page is in cards next to it. Only the
 * menu stays when another page is chosen. The rest has a key, so that it comes in as on any other page.
 */
export const SettingsLayout = ({ title, children }: SettingsLayoutProps) => (
  <>
    <div className="hero-section">
      <div key={title} className="hero-content">
        <h1 className="page-title">{title}</h1>
      </div>
    </div>
    <div className="homepage-main settings-main">
      <SettingsMenu />
      <div key={title} className="settings-content">
        {children}
      </div>
    </div>
  </>
);

const SettingsMenu = () => {
  const { t } = useI18n();
  const player = usePlayer();
  const page = useRouterState({ select: ({ matches }) => matches.at(-1)?.pathname });
  const menu = useRef<HTMLElement>(null);
  // On phones the menu is a row, which scrolls to the chosen page.
  useEffect(() => {
    const row = menu.current?.getBoundingClientRect();
    const chosen = menu.current?.querySelector(".active")?.getBoundingClientRect();
    if (!menu.current || !row || !chosen) return;
    menu.current.scrollLeft += chosen.left - row.left - (row.width - chosen.width) / 2;
  }, [page]);
  return (
    <nav ref={menu} className="info-card tabs settings-menu" aria-label={t("Settings")}>
      <MenuLink to="/settings">{t("Profile")}</MenuLink>
      {player.may_have_userpage ? (
        <MenuLink to="/settings/userpage">{t("Userpage")}</MenuLink>
      ) : (
        <span
          className="tab locked"
          aria-disabled="true"
          data-position="bottom left"
          data-tooltip={t("Your userpage privileges have been revoked by an Administrator.")}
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
  <Link to={to} className="tab" activeOptions={{ exact: true }}>
    {children}
  </Link>
);
