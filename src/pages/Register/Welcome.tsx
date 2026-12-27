import { Link } from "@tanstack/react-router";
import { RichText, useI18n } from "#/i18n/I18n";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./RegisterGuide.css";

interface WelcomeProps {
  /** False if the game found out that the person had an account already. */
  allowed: boolean;
}

export const Welcome = ({ allowed }: WelcomeProps) => {
  const { t } = useI18n();
  const title = allowed ? t("Welcome!") : t("Welcome back!");
  return (
    <>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{title}</h1>
        </div>
      </div>
      <div className="homepage-main narrow-main">
        <section className="info-card register-guide">{allowed ? <FirstSteps /> : <Banned />}</section>
      </div>
    </>
  );
};

const FirstSteps = () => {
  const { t } = useI18n();
  return (
    <>
      <h2>{t("Welcome to Akatsuki")}</h2>
      <p>
        <RichText text="<b>Your account is ready.</b> You can play on Akatsuki now, and <a href='/login'>log in</a> on the website!" />
      </p>
      <p>{t("Here's a few things you might want to check out:")}</p>
      <ul>
        <li>
          <b>
            <Link to="/login">{t("Login")}</Link>
          </b>{" "}
          {t(" - get your account on the website ready")}
        </li>
        <li>
          <b>
            <Link to="/doc/$slug" params={{ slug: "tos" }}>
              {t("Rules")}
            </Link>
          </b>{" "}
          {t(" - they're worth a few minutes")}
        </li>
        <li>
          <b>
            <Link to="/doc/$slug" params={{ slug: "tablet_filters" }}>
              {t("Tablet filters")}
            </Link>
          </b>{" "}
          {t(" - which ones you may use on Relax")}
        </li>
        <li>
          <b>
            <Link to="/doc">{t("Documentation")}</Link>
          </b>{" "}
          {t(" - for when you're stuck")}
        </li>
        <li>
          <b>
            <a href="/discord">{t("Discord")}</a>
          </b>{" "}
          {t(" - meet the other players, and ask for help")}
        </li>
      </ul>
    </>
  );
};

const Banned = () => {
  const { t } = useI18n();
  return (
    <>
      <p>{t("Well, we did warn you.")}</p>
      <h2>{t("Multiaccounts are not allowed on Akatsuki")}</h2>
      <p>
        <RichText text="Your new account is <b>banned</b>, and your main account is <b>restricted</b>. You can appeal in two months, with an email to <b><a href='mailto:support@akatsuki.gg'>support@akatsuki.gg</a></b>. Until then, don't make more accounts, and don't log in to any others that you have: they would be restricted too, and you would have to wait longer. Please read the rules this time." />
      </p>
    </>
  );
};
