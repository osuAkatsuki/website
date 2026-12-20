import { Link } from "@tanstack/react-router";
import { Content } from "#/components/Content";
import { useI18n } from "#/i18n/I18n";

/** What visitors see who seem to have an account already. They can still go on. */
export const SecondAccount = () => {
  const { t } = useI18n();
  return (
    <Content heading={{ title: t("Elmo! Stop!"), picture: "second-account" }}>
      <div className="ui container">
        <div className="ui raised segments">
          <div className="ui segment">
            <p>
              {t(
                "An account has already signed up from this computer or network. If you already have an account, sign in or recover your password. If you share a computer and need help signing up, contact support@akatsuki.gg.",
              )}
            </p>
            <p style={{ marginBottom: 40 }}>
              <Link to="/register" search={{ stopsign: 1 }} className="camouflaged">
                <b>
                  {t(
                    "If you truly have understood what's written above and you have understood that creating a multiaccount will lead to a restriction on your main account, you can click here and you'll be brought to the sign up page.",
                  )}
                </b>
              </Link>
            </p>
          </div>
          <div className="ui right aligned segment">
            <div className="ui buttons">
              <Link className="ui labeled blue icon button" to="/">
                <i className="left chevron icon" />
                {t("Bring me back to safety!")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Content>
  );
};
