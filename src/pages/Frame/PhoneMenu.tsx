import { Link } from "@tanstack/react-router";
import { type MouseEvent, type ReactNode, useState } from "react";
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
        className="ui icon button"
        id="mobile-menu-toggle"
        aria-label={t("Toggle navigation menu")}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
      >
        <i className="list icon" />
      </button>
      {open && <Panel onLeave={close} />}
    </div>
  );
};

const Panel = ({ onLeave }: { onLeave: () => void }) => {
  const { t } = useI18n();
  const user = useSession();
  const { logOut } = useLogOutToHome();
  const { pages, menus, account } = useNavigation();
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
        {user && links}
        <NavigationLinks links={pages} className="single" />
        {menus.map(({ title, links }) => (
          <Submenu key={title} title={title}>
            <NavigationLinks links={links} className="single" />
          </Submenu>
        ))}
        <PlayerSearch />
        <a className="single" href="/discord">
          {t("Discord")}
        </a>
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

const Submenu = ({ title, children }: { title: string; children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="single">
      <button
        type="button"
        className="plain"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {title} <i className={`fa-solid fa-caret-${open ? "up" : "down"}`} />
      </button>
      {open && <div className="phone-submenu">{children}</div>}
    </div>
  );
};
