import { Link } from "@tanstack/react-router";
import { githubUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { LanguageSelector } from "./LanguageSelector";
import "./Footer.css";

export const Footer = () => {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <div className="ui container center">
        <span>© {new Date().getUTCFullYear()} Akatsuki</span>{" "}
        <div className="footer-links">
          <Link to="/team" title={t("Who is working on this thing?")}>
            <i className="fa-solid fa-users" /> {t("Team")}
          </Link>{" "}
          <a href={githubUrl} title={t("Git")}>
            <i className="fa-brands fa-github" /> {t("Github")}
          </a>{" "}
          <Link to="/doc/$slug" params={{ slug: "privacy" }} title={t("How we handle your information")}>
            <i className="fa-solid fa-user-shield" /> {t("Privacy")}
          </Link>
        </div>{" "}
        <LanguageSelector />
      </div>
    </footer>
  );
};
