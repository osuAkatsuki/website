import { useNavigate } from "@tanstack/react-router";
import type { FinishRecoveryRefusal } from "#/api/passwordRecovery";
import { Content } from "#/components/Content";
import { Field } from "#/components/Field";
import { FormCard } from "#/components/FormCard";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { useAccountRefusals } from "#/components/useAccountRefusals";
import { useI18n } from "#/i18n/I18n";
import { useFinishRecovery, useRecovery } from "#/queries/passwordRecovery";

interface FinishRecoveryProps {
  /** It's in the link in the email. */
  recoveryKey: string;
}

/** Asks for a new password. */
export const FinishRecovery = ({ recoveryKey }: FinishRecoveryProps) => {
  const { t } = useI18n();
  const { username } = useRecovery(recoveryKey);
  return (
    <Content>
      <h1 className="sr-only">{t("Reset password")}</h1>
      <div className="ui tiny container">
        <NewPasswordForm recoveryKey={recoveryKey} username={username} />
      </div>
    </Content>
  );
};

const NewPasswordForm = ({ recoveryKey, username }: FinishRecoveryProps & { username: string }) => {
  const { t } = useI18n();
  const { showAfter } = useMessages();
  const navigate = useNavigate();
  const finish = useFinishRecovery();
  const showFailure = useFailureMessage<FinishRecoveryRefusal>({
    ...useAccountRefusals(),
    unknown_key: t("That key could not be found. Perhaps it expired?"),
  });
  return (
    <FormCard
      introduction={t(
        "Glad to have you back here, {{ player }}! To finish the password recovery, type in a new password:",
        { player: username },
      )}
      fields={["password"]}
      busy={finish.isPending || finish.isSuccess}
      onSubmit={({ password }) => {
        finish.mutate(
          { key: recoveryKey, password },
          {
            onSuccess: () => {
              showAfter(
                navigate({ to: "/login" }),
                "success",
                t("Alright, we've changed your password, you should be able to login! Have fun!"),
              );
            },
            onError: showFailure,
          },
        );
      }}
    >
      <Field
        label={t("Password")}
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder={t("Password")}
        required
      />
    </FormCard>
  );
};
