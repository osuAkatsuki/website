import { Link } from "@tanstack/react-router";
import { Trending } from "#/components/Trending";
import { RichText, useI18n } from "#/i18n/I18n";
import { useHomepage } from "#/queries/homepage";
import { Confetti } from "./Confetti";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./FirstSteps.css";

/** Greets a new player, and shows what's worth a look first. */
export const FirstSteps = ({ username }: { username: string }) => {
  const { t } = useI18n();
  const trending = useHomepage().trending_beatmaps.slice(0, 5);
  return (
    <>
      <Confetti />
      <div className="hero-section hero-tall">
        <div className="hero-content">
          <p className="first-steps-ready">
            <i className="fa-solid fa-square-check" aria-hidden="true" /> {t("Your account is ready")}
          </p>
          <h1 className="page-title">
            <RichText
              text="Welcome to Akatsuki, {{ player }}!"
              values={{ player: <span className="first-steps-name">{username}</span> }}
            />
          </h1>
          <p className="page-tagline">{t("The home of relaxed gameplay is yours now. Have fun!")}</p>
          <div className="hero-buttons">
            <Link to="/login" className="btn-primary">
              {t("Log in to the website")}
            </Link>
          </div>
        </div>
      </div>
      <div className="homepage-main">
        {trending.length > 0 && <Trending title={t("Something to play first")} beatmaps={trending} />}
        <div className="card-grid first-steps">
          <section className="info-card">
            <i className="card-icon fa-solid fa-ranking-star" />
            <h2>{t("Play Relax and Autopilot")}</h2>
            <p>{t("Here, both give pp and have leaderboards of their own.")}</p>
            <p className="first-steps-links">
              <Link to="/leaderboard" search={{ mode: 0, rx: 1 }}>
                {t("Relax leaderboard")}
              </Link>
              <Link to="/doc/$slug" params={{ slug: "tablet_filters" }}>
                {t("Allowed tablet filters")}
              </Link>
            </p>
          </section>
          <section className="info-card">
            <i className="card-icon fa-solid fa-user-group" />
            <h2>{t("Meet the other players")}</h2>
            <p>{t("Our Discord server is where everybody talks, and where you get help.")}</p>
            <p className="first-steps-links">
              <a href="/discord">{t("Join our Discord")}</a>
            </p>
          </section>
          <section className="info-card">
            <i className="card-icon fa-solid fa-scale-balanced" />
            <h2>{t("Know the rules")}</h2>
            <p>{t("They're worth a few minutes. The most important one: only one account each.")}</p>
            <p className="first-steps-links">
              <Link to="/doc/$slug" params={{ slug: "tos" }}>
                {t("Read the rules")}
              </Link>
            </p>
          </section>
        </div>
        <p className="first-steps-stuck">
          <RichText text="Stuck? Have a look at our <a href='/doc'>documentation</a>." />
        </p>
      </div>
    </>
  );
};
