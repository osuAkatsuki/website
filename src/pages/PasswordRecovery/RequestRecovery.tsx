import { useNavigate } from "@tanstack/react-router";
import type { RequestRecoveryRefusal } from "#/api/passwordRecovery";
import { captchaAnswer, CaptchaField } from "#/components/CaptchaField";
import { Content } from "#/components/Content";
import { Field } from "#/components/Field";
import { FormCard } from "#/components/FormCard";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { useRequestRecovery } from "#/queries/passwordRecovery";
import { useWebsite } from "#/queries/website";

/** Sends an email to people who forgot their password. */
export const RequestRecovery = () => {
  const { t } = useI18n();
  return (
    <Content>
      <h1 className="sr-only">{t("Reset password")}</h1>
      <div className="ui tiny container">
        <RequestForm />
      </div>
    </Content>
  );
};

const RequestForm = () => {
  const { t } = useI18n();
  const { showAfter } = useMessages();
  const navigate = useNavigate();
  const { captcha_site_key: captchaKey } = useWebsite();
  const request = useRequestRecovery();
  const showFailure = useFailureMessage<RequestRecoveryRefusal>({
    already_logged_in: t("You're already logged in!"),
    wrong_captcha: t("Captcha is invalid."),
  });
  return (
    <FormCard
      introduction={t(
        "Forgot your password? Worry not! Here you can reset it. Just tell us your username or email address, and we'll take care of it. You will receive an email at the email address you used to sign up on Akatsuki. To continue the password reset procedure, click the link on that email.",
      )}
      fields={["username", captchaAnswer]}
      busy={request.isPending || request.isSuccess}
      onSubmit={({ username, [captchaAnswer]: captcha }) => {
        request.mutate(
          { username, captcha },
          {
            onSuccess: () => {
              showAfter(
                navigate({ to: "/" }),
                "success",
                t("If your account is eligible for password recovery, you will receive an email shortly."),
              );
            },
            onError: showFailure,
          },
        );
      }}
    >
      <Field
        label={t("Username or Email Address")}
        name="username"
        type="text"
        autoComplete="username"
        placeholder={t("e.g. Aika")}
        required
      />
      <CaptchaField siteKey={captchaKey} attempt={request.submittedAt} />
    </FormCard>
  );
};
