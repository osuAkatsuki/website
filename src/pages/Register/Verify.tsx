import { Link, Navigate } from "@tanstack/react-router";
import { RichText, useI18n } from "#/i18n/I18n";
import { useVerification } from "#/queries/registration";
import { useWebsite } from "#/queries/website";
import { ConnectWithPatcher } from "./ConnectWithPatcher";
import { ConnectWithShortcut } from "./ConnectWithShortcut";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "#/styles/pulse-dot.css";
import "./Verify.css";

interface VerifyProps {
  /** Who has just registered, or tried to log in. Without it, the page doesn't notice that they're verified. */
  userId: number | undefined;
}

/** Explains how to log in with the game, which verifies a new account. */
export const Verify = ({ userId }: VerifyProps) => {
  const { t } = useI18n();
  const { patcher_available: patcherAvailable } = useWebsite();
  const verification = useVerification(userId);
  if (verification?.verified) return <Navigate to="/register/welcome" search={{ u: userId }} />;

  return (
    <>
      <div className="hero-section hero-tall">
        <div className="hero-content">
          <h1 className="page-title">{t("One step left")}</h1>
          <p className="page-tagline">
            {t("Log in to the game with your new account, and you're ready to play on Akatsuki.")}
          </p>
          {verification && (
            <p className="verify-waiting">
              <span className="pulse-dot" />
              {t("Waiting for you in the game. This page goes on by itself.")}
            </p>
          )}
        </div>
      </div>
      <div className="homepage-main">
        <p className="verify-needs">
          {t("You need osu!(stable) on a computer. osu!(lazer) can't connect to Akatsuki.")}
        </p>
        <div className="verify-ways">
          {patcherAvailable && <ConnectWithPatcher />}
          <ConnectWithShortcut />
        </div>
        <div className="verify-help">
          <p>
            <Link to="/doc/$slug" params={{ slug: "connection_guide" }}>
              {t("How to connect on Linux and macOS")}
            </Link>
          </p>
          <p>
            <RichText text="Stuck? Ask on our <a href='/discord'>Discord server</a>." />
          </p>
        </div>
      </div>
    </>
  );
};
