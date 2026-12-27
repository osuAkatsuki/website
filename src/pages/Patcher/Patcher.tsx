import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { CopyButton } from "#/components/CopyButton";
import { patcherPageUrl, patcherUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { MissComparison } from "./MissComparison";
import cursorPicture from "./cursor.avif";
import gamePicture from "./game.avif";
import livePpPicture from "./live-pp.avif";
import { MoreFeatures } from "./MoreFeatures";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./Patcher.css";

/** Presents the patcher. Staff can turn its download off. */
export const Patcher = ({ available }: { available: boolean }) => {
  const { t } = useI18n();
  return (
    <>
      <div className="hero-section patcher-hero">
        <div className="hero-content">
          <div className="patcher-intro">
            <h1 className="page-title">{t("Akatsuki Patcher")}</h1>
            <p className="page-tagline">
              {t("Adds what osu! leaves out on Relax and Autopilot, and more ways to make the game yours.")}
            </p>
            {available ? <Download /> : <span className="btn-secondary">{t("Currently unavailable")}</span>}
            <p className="patcher-privacy">
              <RichText text="To keep the game fair, it tells us about your device, your game and the programs that are running, with their window titles. More in our <a href='/doc/privacy'>privacy policy</a>." />
            </p>
          </div>
          <img
            className="patcher-picture"
            src={gamePicture}
            alt={t("A play on Relax, with live pp, the unstable rate and a purple cursor trail")}
            width="1280"
            height="736"
          />
        </div>
      </div>
      <div className="homepage-main">
        <section className="patcher-feature">
          <div>
            <h2 className="page-heading">{t("See your misses")}</h2>
            <p>
              {t(
                "On Relax and Autopilot, osu! doesn't show when you miss. The patcher does, and you can turn on failing too.",
              )}
            </p>
          </div>
          <MissComparison />
        </section>
        <section className="patcher-feature">
          <div>
            <h2 className="page-heading">{t("Watch your pp while you play")}</h2>
            <p>
              {t(
                "See what your play is worth at any moment. On Relax and Autopilot, the in-game leaderboard can rank it by pp too.",
              )}
            </p>
          </div>
          <img
            className="patcher-picture"
            src={livePpPicture}
            alt={t("The pp of a play, in the corner of the game")}
            width="960"
            height="540"
            loading="lazy"
          />
        </section>
        <section className="patcher-feature">
          <div>
            <h2 className="page-heading">{t("Make it look like yours")}</h2>
            <p>
              {t(
                "Choose the size, length and color of your cursor trail, use shaders, and adjust how sliders look.",
              )}
            </p>
          </div>
          <img
            className="patcher-picture"
            src={cursorPicture}
            alt={t("A purple cursor trail between circles")}
            width="960"
            height="540"
            loading="lazy"
          />
        </section>
        <MoreFeatures />
        <h2 className="page-heading">{t("How to start")}</h2>
        <ol className="card-grid patcher-steps">
          <Step number={1} title={t("Download")}>
            <RichText text="Download the patcher and open it. If Windows says that .NET is missing, <a href='https://aka.ms/dotnet/6.0/windowsdesktop-runtime-win-x86.exe'>get it from Microsoft</a> first." />
          </Step>
          <Step number={2} title={t("Launch")}>
            {t("Press Launch. It starts osu! and connects you to Akatsuki.")}
          </Step>
          <Step number={3} title={t("Choose")}>
            {t("In osu!'s options, go to Akatsuki and pick what you want to use.")}
          </Step>
        </ol>
        <p className="patcher-antivirus">
          <i className="fa-solid fa-shield-halved" />
          <span>
            <RichText text="Some antivirus programs block the patcher, because it changes the game while it runs. Our <a href='/doc/patcher_troubleshooting'>troubleshooting guide</a> says what to do." />
          </span>
        </p>
      </div>
    </>
  );
};

/** The download, or on phones and tablets a way to get the page's address to a computer. */
const Download = () => {
  const { t } = useI18n();
  return (
    <>
      <div className="patcher-download">
        <a href={patcherUrl} className="btn-primary">
          {t("Download for Windows")}
        </a>
        <Link to="/doc/$slug" params={{ slug: "patcher_troubleshooting" }}>
          {t("Troubleshooting")}
        </Link>
      </div>
      <div className="patcher-on-phone">
        <p>{t("The patcher is for Windows. Open this page on your computer to download it.")}</p>
        <CopyButton text={patcherPageUrl} label={t("Copy link")} />
      </div>
    </>
  );
};

interface StepProps {
  number: number;
  title: string;
  children: ReactNode;
}

const Step = ({ number, title, children }: StepProps) => (
  <li className="info-card">
    <span className="card-icon">{number}</span>
    <h3>{title}</h3>
    <p>{children}</p>
  </li>
);
