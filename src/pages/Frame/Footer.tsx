import { Link } from "@tanstack/react-router";
import { githubUrl, youtubeUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { LanguageSelector } from "./LanguageSelector";
import "./Footer.css";

export const Footer = () => {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <div className="site-width">
        <span>© {new Date().getUTCFullYear()} Akatsuki</span>{" "}
        <div className="footer-links">
          <Link to="/team" title={t("Who is working on this thing?")}>
            <i className="fa-solid fa-users" /> {t("Team")}
          </Link>{" "}
          <Link to="/doc/$slug" params={{ slug: "tos" }}>
            <i className="fa-solid fa-scale-balanced" /> {t("Rules")}
          </Link>{" "}
          <Link to="/doc/$slug" params={{ slug: "privacy" }} title={t("How we handle your information")}>
            <i className="fa-solid fa-user-shield" /> {t("Privacy")}
          </Link>{" "}
          <a href={githubUrl} title={t("Git")}>
            <i className="fa-brands fa-github" /> {t("Github")}
          </a>{" "}
          <a href={youtubeUrl} title={t("YouTube Channel")}>
            <i className="fa-brands fa-youtube" /> YouTube
          </a>
        </div>{" "}
        <LanguageSelector />
      </div>
    </footer>
  );
};
