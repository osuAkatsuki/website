import { Link } from "@tanstack/react-router";
import { Menu } from "#/components/Menu";
import { avatarUrl } from "#/domain/urls";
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
  const { everybody, account } = useNavigation();
  return (
    <div className="desktop-menu">
      <NavigationLinks links={everybody} className="item" />
      <div className="desktop-menu-right">
        <PremiumLink />
        <div className="item desktop-search">
          <PlayerSearch />
        </div>
        {user ? (
          <Menu
            title={
              <>
                <img src={avatarUrl(user.id)} alt="" />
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
