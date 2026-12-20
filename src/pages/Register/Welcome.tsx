import { Link } from "@tanstack/react-router";
import { Content } from "#/components/Content";
import { RichText, useI18n } from "#/i18n/I18n";

interface WelcomeProps {
  /** False if the game found out that the person had an account already. */
  allowed: boolean;
}

export const Welcome = ({ allowed }: WelcomeProps) => {
  const { t } = useI18n();
  const title = allowed ? t("Welcome!") : t("Welcome back!");
  return (
    <Content heading={{ title, picture: "welcome", right: true }}>
      <div className="ui container">
        <div className="ui segments">{allowed ? <FirstSteps /> : <Banned />}</div>
      </div>
    </Content>
  );
};

const FirstSteps = () => {
  const { t } = useI18n();
  return (
    <>
      <div className="ui segment">
        <h2 className="ui heading big">{t("Welcome to Akatsuki")}</h2>
      </div>
      <div className="ui segment">
        <p>
          <RichText text="We're glad to have you here. <b>Your account is now active.</b> You can now play on Akatsuki and <a href='/login'>log in</a> on the website!" />
        </p>
        <p>{t("Here's a few things you might want to check out:")}</p>
        <ul className="ui list">
          <li>
            <b>
              <Link to="/login">{t("Login")}</Link>
            </b>{" "}
            {t(" - in case you don't know where to start")}
          </li>
          <li>
            <b>
              <Link to="/doc/$slug" params={{ slug: "tos" }}>
                {t("Rules")}
              </Link>
            </b>{" "}
            {t(" - in case you haven't already read them")}
          </li>
          <li>
            <b>
              <Link to="/doc">{t("Documentation")}</Link>
            </b>{" "}
            {t(" - in case, well, you need help doing stuff")}
          </li>
          <li>
            <b>
              <a href="/discord">{t("Discord")}</a>
            </b>{" "}
            {t(" - in case you want to talk with people about Akatsuki")}
          </li>
        </ul>
      </div>
    </>
  );
};

const Banned = () => {
  const { t } = useI18n();
  return (
    <>
      <div className="ui segment">{t("Congratulations for not reading things!")}</div>
      <div className="ui center aligned segment">
        <h2 className="ui heading big">{t("Multiaccounts are not allowed on Akatsuki")}</h2>
      </div>
      <div className="ui segment">
        <RichText text="Your new account has been <b>banned</b> and your main account has been <b>restricted</b>. You can appeal in two months by sending an email to <b><a href='mailto:support@akatsuki.gg'>support@akatsuki.gg</a></b>. Any further accounts you create will be restricted and extend your appeal cooldown. Logging into any of your other accounts will also result in the same fate. You better read the rules next time." />
      </div>
    </>
  );
};
