import { Link } from "@tanstack/react-router";
import { Content } from "#/components/Content";
import { useI18n } from "#/i18n/I18n";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./SecondAccount.css";

/** What visitors see who seem to have an account already. They can still go on. */
export const SecondAccount = () => {
  const { t } = useI18n();
  return (
    <Content>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Elmo! Stop!")}</h1>
        </div>
      </div>
      <div className="homepage-main narrow-main">
        <section className="info-card second-account">
          <p>
            {t(
              "An account has already signed up from this computer or network. If you already have an account, sign in or recover your password. If you share a computer and need help signing up, contact support@akatsuki.gg.",
            )}
          </p>
          <p>
            <Link to="/register" search={{ stopsign: 1 }} className="camouflaged">
              <b>
                {t(
                  "I know that my main account gets restricted if I make a second one. Take me to the registration anyway.",
                )}
              </b>
            </Link>
          </p>
          <Link className="btn-primary second-account-back" to="/">
            <i className="fa-solid fa-chevron-left" aria-hidden="true" />
            {t("Bring me back to safety!")}
          </Link>
        </section>
      </div>
    </Content>
  );
};
