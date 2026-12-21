import { Link } from "@tanstack/react-router";
import { Content } from "#/components/Content";
import { patcherUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./Patcher.css";

/** Presents the patcher. Staff can turn its download off. */
export const Patcher = ({ available }: { available: boolean }) => {
  const { t } = useI18n();
  return (
    <Content>
      <div className="hero-section hero-tall">
        <div className="hero-content">
          <h1 className="page-title">{t("Akatsuki Patcher")}</h1>
          <p className="page-tagline">
            {t("Adds what osu! leaves out on Relax and Autopilot, and more ways to make the game yours.")}
          </p>
          <div className="hero-buttons patcher-buttons">
            {available ? (
              <a href={patcherUrl} className="btn-primary">
                {t("Download for Windows")}
              </a>
            ) : (
              <span className="btn-secondary">{t("Currently unavailable")}</span>
            )}
            <Link to="/doc/$slug" params={{ slug: "patcher_troubleshooting" }} className="btn-secondary">
              {t("Troubleshooting")}
            </Link>
          </div>
          <p className="patcher-privacy">
            <RichText text="The patcher sends us technical information, as described in our <a href='/doc/privacy'>privacy policy</a>." />
          </p>
        </div>
      </div>
      <div className="homepage-main">
        <h2 className="page-heading">{t("What it adds")}</h2>
        <div className="card-grid patcher-features">
          <Feature
            icon="circle-xmark"
            title={t("Misses and failing")}
            text={t("See your misses on Relax and Autopilot, and turn on failing if you want the challenge.")}
          />
          <Feature
            icon="ranking-star"
            title={t("Ranking panel")}
            text={t("After a play, see how it changed your rank, accuracy and pp.")}
          />
          <Feature
            icon="chart-line"
            title={t("Live pp")}
            text={t("Watch your pp while you play. The in-game leaderboard can rank your play by pp too.")}
          />
          <Feature
            icon="bullseye"
            title={t("Hit errors")}
            text={t("Show your unstable rate, and mark misaimed and mistimed taps on the hit error bar.")}
          />
          <Feature
            icon="arrow-pointer"
            title={t("Cursor and sliders")}
            text={t(
              "Change the size and color of your cursor trail, use shaders, and adjust how sliders look.",
            )}
          />
          <Feature
            icon="music"
            title={t("Song select")}
            text={t("Switch leaderboards by turning Relax or Autopilot on, and copy the mods of any score.")}
          />
        </div>
        <h2 className="page-heading">{t("How to start")}</h2>
        <ol className="card-grid patcher-steps">
          <Step
            number={1}
            title={t("Download")}
            text={t("Download the patcher and open it. There's nothing to install.")}
          />
          <Step
            number={2}
            title={t("Launch")}
            text={t("Press Launch. It starts osu! and connects you to Akatsuki.")}
          />
          <Step
            number={3}
            title={t("Choose")}
            text={t("In osu!'s options, go to Akatsuki and pick what you want to use.")}
          />
        </ol>
      </div>
    </Content>
  );
};

interface FeatureProps {
  icon: string;
  title: string;
  text: string;
}

const Feature = ({ icon, title, text }: FeatureProps) => (
  <div className="info-card">
    <i className={`card-icon fa-solid fa-${icon}`} />
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);

interface StepProps {
  number: number;
  title: string;
  text: string;
}

const Step = ({ number, title, text }: StepProps) => (
  <li className="info-card">
    <span className="card-icon">{number}</span>
    <h3>{title}</h3>
    <p>{text}</p>
  </li>
);
