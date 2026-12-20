import { Link } from "@tanstack/react-router";
import { useI18n } from "#/i18n/I18n";
import { DesktopMenu } from "./DesktopMenu";
import logo from "./logo.webp?no-inline";
import { PhoneMenu } from "./PhoneMenu";
import "./Navbar.css";

/** The bar on top of every page. What's in it depends on how wide the screen is. */
export const Navbar = () => {
  const { t } = useI18n();
  return (
    <nav className="ui secondary menu" id="navbar" aria-label={t("Main navigation")}>
      <div className="ui container">
        <div className="item">
          <Link className="navbar-logo" to="/" title={t("Home page")}>
            <img src={logo} alt="Akatsuki" width="49" height="28" />
          </Link>
        </div>
        <DesktopMenu />
        <PhoneMenu />
      </div>
    </nav>
  );
};
