import { Link } from "@tanstack/react-router";
import { type MouseEvent, useState } from "react";
import { avatarUrl, guestAvatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useSession } from "#/queries/session";
import { NavigationLinks } from "./NavigationLinks";
import { PlayerSearch } from "./PlayerSearch";
import { PremiumLink } from "./PremiumLink";
import { useLogOutToHome } from "./useLogOutToHome";
import { useNavigation } from "./useNavigation";
import "./PhoneMenu.css";

/** What's in the bar on phones: a button, and the list that it opens. */
export const PhoneMenu = () => {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };
  return (
    <div className="phone-menu">
      <PremiumLink />
      <button
        type="button"
        id="mobile-menu-toggle"
        aria-label={t("Toggle navigation menu")}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
      >
        <i className="fa-solid fa-list" />
      </button>
      {open && <Panel onLeave={close} />}
    </div>
  );
};

const Panel = ({ onLeave }: { onLeave: () => void }) => {
  const { t } = useI18n();
  const user = useSession();
  const { logOut } = useLogOutToHome();
  const { everybody, account } = useNavigation();
  const links = <NavigationLinks links={account} className="single" />;

  const closeAfterLink = ({ target }: MouseEvent) => {
    if (target instanceof Element && target.closest("a")) onLeave();
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- the links in it are what people click or press
    <div
      className="phone-menu-panel"
      role="navigation"
      aria-label={t("Mobile navigation")}
      onClick={closeAfterLink}
      onSubmit={onLeave}
    >
      <div className="phone-menu-head">
        {user ? (
          <Link to="/u/$user" params={{ user: String(user.id) }} className="phone-menu-player">
            <img src={avatarUrl(user.id)} alt="" />
            {user.username}
          </Link>
        ) : (
          <>
            <div className="phone-menu-player">
              <img src={guestAvatarUrl} alt="" />
              {t("Guest")}
            </div>
            <div className="phone-menu-guest">{links}</div>
          </>
        )}
      </div>
      <div className="phone-menu-links">
        <PlayerSearch />
        {user && links}
        <NavigationLinks links={everybody} className="single" />
        {user && (
          <button
            type="button"
            className="plain single"
            onClick={() => {
              onLeave();
              logOut();
            }}
          >
            {t("Log out")}
          </button>
        )}
      </div>
    </div>
  );
};
