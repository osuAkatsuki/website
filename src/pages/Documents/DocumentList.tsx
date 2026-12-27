import { Link } from "@tanstack/react-router";
import { type I18n, useI18n } from "#/i18n/I18n";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./DocumentList.css";

export interface DocumentLink {
  slug: string;
  title: string;
}

const describe = (slug: string, t: I18n["t"]): { icon: string; about?: string } => {
  switch (slug) {
    case "aika":
      return { icon: "robot", about: t("The commands that our chat bot understands.") };
    case "connection_guide":
      return {
        icon: "plug",
        about: t("How to play here on Windows, Linux and macOS, and how to go back to Bancho."),
      };
    case "faq":
      return { icon: "circle-question", about: t("Short answers to what players ask most.") };
    case "nomination_criteria":
      return {
        icon: "award",
        about: t("How maps get ranked or loved on Akatsuki, and what they need for it."),
      };
    case "patcher_troubleshooting":
      return { icon: "screwdriver-wrench", about: t("What to do when the patcher doesn't start or work.") };
    case "privacy":
      return {
        icon: "user-shield",
        about: t("What information we collect, what we use it for, and your choices."),
      };
    case "restrictions_appeals":
      return { icon: "scale-balanced", about: t("What a restriction means, and how to appeal it.") };
    case "tablet_filters":
      return { icon: "sliders", about: t("Which tablet filters you may use on Relax.") };
    case "tos":
      return { icon: "file-contract", about: t("The rules you agree to by playing on Akatsuki.") };
    default:
      return { icon: "file-lines" };
  }
};

export const DocumentList = ({ documents }: { documents: readonly DocumentLink[] }) => {
  const { t } = useI18n();
  return (
    <>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Documentation")}</h1>
          <p className="page-tagline">
            {t("How to connect, what the rules are, and what to do when something goes wrong.")}
          </p>
        </div>
      </div>
      <div className="homepage-main">
        <div className="card-grid">
          {documents.map(({ slug, title }) => {
            const { icon, about } = describe(slug, t);
            return (
              <Link key={slug} className="info-card" to="/doc/$slug" params={{ slug }}>
                <i className={`card-icon fa-solid fa-${icon}`} />
                <i className="docs-arrow fa-solid fa-arrow-right" />
                <h2>{title}</h2>
                {about && <p>{about}</p>}
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
};
