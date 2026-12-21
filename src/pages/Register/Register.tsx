import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { RegistrationRefusal } from "#/api/registration";
import { captchaAnswer, CaptchaField } from "#/components/CaptchaField";
import { Content } from "#/components/Content";
import { Field } from "#/components/Field";
import { FormCard } from "#/components/FormCard";
import { MessageBar, useFailureMessage, useMessages } from "#/components/Messages";
import { useAccountRefusals } from "#/components/useAccountRefusals";
import { shortestPassword, usernamePattern } from "#/domain/accounts";
import { RichText, useI18n } from "#/i18n/I18n";
import { useRegister, useRegistration } from "#/queries/registration";
import { useWebsite } from "#/queries/website";
import "#/styles/hero.css";
import "#/styles/cards.css";

interface RegisterProps {
  /** Whether the visitor seems to have an account, and wants to make another one. */
  again: boolean;
}

export const Register = ({ again }: RegisterProps) => {
  const { t } = useI18n();
  const { open } = useRegistration();
  return (
    <Content>
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="page-title">{t("Register")}</h1>
        </div>
      </div>
      <div className="homepage-main narrow-main">
        {!open && (
          <MessageBar type="error">
            {t("Sorry, it's not possible to register at the moment. Please try again later.")}
          </MessageBar>
        )}
        {open && again && (
          <MessageBar type="warning">
            {t(
              "Careful: it looks like you already have an account. If you make a second one, you'll probably be restricted!",
            )}
          </MessageBar>
        )}
        {open && <RegistrationForm />}
      </div>
    </Content>
  );
};

const RegistrationForm = () => {
  const { t } = useI18n();
  const { showAfter } = useMessages();
  const navigate = useNavigate();
  const { captcha_site_key: captchaKey } = useWebsite();
  const register = useRegister();
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const isDifferent = repeated !== "" && repeated !== password;
  const showFailure = useFailureMessage<RegistrationRefusal>({
    ...useAccountRefusals(),
    already_logged_in: t("You're already logged in!"),
    closed: t("Sorry, it's not possible to register at the moment. Please try again later."),
    username_mixes_underscores_and_spaces: t("An username can't contain both underscores and spaces."),
    wrong_key: t("Please pass a valid key."),
    wrong_captcha: t("Captcha is invalid."),
    not_possible: t("We could not register this account with those details."),
  });

  return (
    <>
      {isDifferent && (
        <div role="status">
          <MessageBar type="warning">{t("The passwords don't match!")}</MessageBar>
        </div>
      )}
      <FormCard
        fields={["username", "email", captchaAnswer]}
        busy={register.isPending || register.isSuccess}
        invalid={isDifferent}
        onSubmit={({ username, email, [captchaAnswer]: captcha }) => {
          register.mutate(
            { username, email, password, captcha },
            {
              onSuccess: (userId) => {
                showAfter(
                  navigate({ to: "/register/verify", search: { u: userId } }),
                  "success",
                  t("You have been successfully registered on Akatsuki!"),
                );
              },
              onError: showFailure,
            },
          );
        }}
      >
        <Field
          label={<RichText text="Username (2 to 15 characters, alphanumeric, spaces, <code>_[]-</code>)" />}
          name="username"
          type="text"
          autoComplete="username"
          placeholder={t("eg. Aika")}
          pattern={usernamePattern}
          required
        />
        <Field
          label={t("Email")}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("e.g. aika@akatsuki.gg")}
          required
        />
        <Field
          label={t("Password (at least 8 characters)")}
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="********"
          minLength={shortestPassword}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
          }}
          required
        />
        <Field
          label={t("Confirm Password")}
          name="repeated_password"
          type="password"
          autoComplete="new-password"
          placeholder="********"
          value={repeated}
          onChange={(event) => {
            setRepeated(event.target.value);
          }}
          required
        />
        <CaptchaField siteKey={captchaKey} attempt={register.submittedAt} />
      </FormCard>
    </>
  );
};
