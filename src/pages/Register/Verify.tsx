import { Navigate } from "@tanstack/react-router";
import { Content } from "#/components/Content";
import { RichText, useI18n } from "#/i18n/I18n";
import { useVerification } from "#/queries/registration";

interface VerifyProps {
  /** Who has just registered, or tried to log in. Without it, the page doesn't notice that they're verified. */
  userId: number | undefined;
}

/** Explains how to log in with the game, which verifies a new account. */
export const Verify = ({ userId }: VerifyProps) => {
  const { t } = useI18n();
  const verification = useVerification(userId);
  if (verification?.verified) return <Navigate to="/register/welcome" search={{ u: userId }} />;

  return (
    <Content heading={{ title: t("Welcome to Akatsuki!"), picture: "welcome", right: true }}>
      <div className="ui container">
        <div className="ui segment">
          <h2 className="ui heading big">{t("Connecting to Akatsuki's servers")}</h2>
          <h3 className="ui heading">
            {t("To switch to akatsuki, you must run your osu with the -devserver command line argument.")}
            <br />
            {t("The simplest way to do this is probably with a shortcut:")}
          </h3>
          <ol className="ui list">
            <li>
              <a href="/static/images/connection/conn_1.png">{t("Create a shortcut of osu!.exe.")}</a>
            </li>
            <li>
              <a href="/static/images/connection/conn_2.png">{t("Edit the shortcut's properties.")}</a>
            </li>
            <li>
              <a href="/static/images/connection/conn_3.png">
                {t("Add ` -devserver akatsuki.gg` to the Target path (the space matters).")}
              </a>
            </li>
            <li>
              {t(
                "Run the new shortcut to launch Akatsuki - no need to use anything like a switcher, and you can rename it whatever you'd like.",
              )}
            </li>
          </ol>
          <p>
            <RichText text="If you have any problems connecting, feel free to join our <a href='/discord'>Discord server</a> and move to the #help channel.<br>Please provide as much information as you can in your message!" />
          </p>
        </div>
      </div>
    </Content>
  );
};
