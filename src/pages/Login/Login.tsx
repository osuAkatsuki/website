import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { LogInRefusal } from "#/api/session";
import { captchaAnswer, CaptchaField } from "#/components/CaptchaField";
import { Content } from "#/components/Content";
import { Field } from "#/components/Field";
import { FormCard } from "#/components/FormCard";
import { MessageBar, useFailureMessage, useMessages } from "#/components/Messages";
import { Refusal } from "#/domain/refusal";
import { useI18n } from "#/i18n/I18n";
import { useLogIn } from "#/queries/session";
import { useWebsite } from "#/queries/website";
import "#/styles/hero.css";
import "#/styles/cards.css";

interface LoginProps {
  /** The page that somebody has to log in for. */
  redirectTo: string | undefined;
}

export const Login = ({ redirectTo }: LoginProps) => {
  const { t } = useI18n();
  const { captcha_site_key: captchaKey } = useWebsite();
  const { showAfter } = useMessages();
  const navigate = useNavigate();
  const logIn = useLogIn();
  const [needsCaptcha, setNeedsCaptcha] = useState(false);
  const notVerified = t("You will need to verify your account first.");
  const showFailure = useFailureMessage<LogInRefusal>({
    already_logged_in: t("You're already logged in!"),
    incomplete: t("Username or password not set."),
    wrong_credentials: t("Incorrect username or password."),
    too_many_wrong_passwords: t("There were too many wrong passwords. Please try again in an hour."),
    captcha_needed: t("There were too many wrong passwords. Please solve the captcha to log in."),
    not_verified: notVerified,
    banned_or_locked: t("You are not allowed to login. This means your account is either banned or locked."),
  });

  const handleFailure = (error: Error) => {
    const refusal = error instanceof Refusal ? error : undefined;
    const reason = refusal?.reason as LogInRefusal | undefined;
    if (reason === "not_verified") {
      const toVerification = navigate({ to: "/register/verify", search: { u: refusal?.userId } });
      showAfter(toVerification, "warning", notVerified);
      return;
    }
    if (reason === "captcha_needed") setNeedsCaptcha(true);
    showFailure(error);
  };

  return (
    <>
      {redirectTo && logIn.isIdle && <MessageBar type="warning">{t("You need to login first.")}</MessageBar>}
      <Content>
        <div className="hero-section">
          <div className="hero-content">
            <h1 className="page-title">{t("Log in")}</h1>
          </div>
        </div>
        <div className="homepage-main narrow-main">
          <FormCard
            fields={["username", "password", captchaAnswer]}
            busy={logIn.isPending || logIn.isSuccess}
            onSubmit={({ username, password, [captchaAnswer]: captcha }) => {
              logIn.mutate(
                { username, password, captcha },
                {
                  onSuccess: (player) => {
                    showAfter(
                      navigate({ href: redirectTo ?? "/" }),
                      "success",
                      t("Hey {{ player }}! You are now logged in.", { player: player.username }),
                    );
                  },
                  onError: handleFailure,
                },
              );
            }}
          >
            <Field
              label={t("Username (or email)")}
              name="username"
              type="text"
              autoComplete="username"
              placeholder={t("eg. Aika")}
              required
            />
            <Field
              label={
                <>
                  {t("Password")} <Link to="/pwreset">{t("(reset password)")}</Link>
                </>
              }
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="********"
              required
            />
            {needsCaptcha && <CaptchaField siteKey={captchaKey} attempt={logIn.submittedAt} />}
          </FormCard>
        </div>
      </Content>
    </>
  );
};
