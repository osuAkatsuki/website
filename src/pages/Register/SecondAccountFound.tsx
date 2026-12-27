import { RichText, useI18n } from "#/i18n/I18n";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./SecondAccountFound.css";

export const SecondAccountFound = () => {
  const { t } = useI18n();
  return (
    <>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Welcome back!")}</h1>
        </div>
      </div>
      <div className="homepage-main narrow-main">
        <section className="info-card second-account-found">
          <p>{t("Well, we did warn you.")}</p>
          <h2>{t("Multiaccounts are not allowed on Akatsuki")}</h2>
          <p>
            <RichText text="Your new account is <b>banned</b>, and your main account is <b>restricted</b>. You can appeal in two months, with an email to <b><a href='mailto:support@akatsuki.gg'>support@akatsuki.gg</a></b>. Until then, don't make more accounts, and don't log in to any others that you have: they would be restricted too, and you would have to wait longer. Please read the rules this time." />
          </p>
        </section>
      </div>
    </>
  );
};
