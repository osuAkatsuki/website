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
      introduction={t("Almost there, {{ player }}! Choose a new password:", { player: username })}
      fields={["password"]}
      busy={finish.isPending || finish.isSuccess}
      onSubmit={({ password }) => {
        finish.mutate(
          { key: recoveryKey, password },
          {
            onSuccess: (player) => {
              showAfter(
                // Somebody can recover another account than the one that they're logged in to.
                navigate({ to: player ? "/" : "/login" }),
                "success",
                t("Your password is changed. You can log in with it now!"),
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
