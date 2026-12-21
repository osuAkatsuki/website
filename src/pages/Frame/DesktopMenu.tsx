import { Link } from "@tanstack/react-router";
import { Menu } from "#/components/Menu";
import { may } from "#/domain/privileges";
import { adminPanelUrl, avatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { NavigationLinks } from "./NavigationLinks";
import { PlayerSearch } from "./PlayerSearch";
import { PremiumLink } from "./PremiumLink";
import { useLogOutToHome } from "./useLogOutToHome";
import { useNavigation } from "./useNavigation";
import "./DesktopMenu.css";

/** What's in the bar, next to each other. It isn't shown on phones. */
export const DesktopMenu = () => {
  const { t } = useI18n();
  const user = useSession();
  const { logOut } = useLogOutToHome();
  const { pages, menus, account } = useNavigation();
  return (
    <div className="desktop-menu">
      <NavigationLinks links={pages} className="item" />
      {menus.map(({ title, links }) => (
        <Menu key={title} title={title}>
          <NavigationLinks links={links} className="item" />
        </Menu>
      ))}
      <a className="item" href="/discord">
        {t("Discord")}
      </a>
      {may(user, "openAdminPanel") && (
        <a className="item" href={adminPanelUrl("overview")}>
          <b>{t("Admin Panel")}</b>
        </a>
      )}
      <div className="desktop-menu-right">
        <PremiumLink />
        <div className="item">
          <PlayerSearch />
        </div>
        {user ? (
          <Menu
            title={
              <>
                <img className="ui avatar image" src={avatarUrl(user.id)} alt="" />
                <span>{user.username}</span>
              </>
            }
          >
            <Link className="item" to="/u/$user" params={{ user: String(user.id) }}>
              {t("Profile")}
            </Link>
            <NavigationLinks links={account} className="item" />
            <button type="button" className="plain item" onClick={logOut}>
              {t("Log out")}
            </button>
          </Menu>
        ) : (
          <NavigationLinks links={account} className="item" />
        )}
      </div>
    </div>
  );
};
