import { useNavigate } from "@tanstack/react-router";
import type { RenameRefusal } from "#/api/settings";
import { Field } from "#/components/Field";
import { Form } from "#/components/Form";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { SettingsLayout } from "#/components/SettingsLayout";
import { SubmitButton } from "#/components/SubmitButton";
import { useAccountRefusals } from "#/components/useAccountRefusals";
import { usernamePattern } from "#/domain/accounts";
import { may, mayRename } from "#/domain/privileges";
import { RichText, useI18n } from "#/i18n/I18n";
import { usePlayer } from "#/queries/session";
import { useRename } from "#/queries/settings";

export const UsernameSettings = () => {
  const { t } = useI18n();
  const player = usePlayer();
  return (
    <SettingsLayout title={t("Change Username")} player={player}>
      <div className="ui aligned segment">
        <h2 className="ui medium header">{t("Username")}</h2>
        {!may(player, "renameAnytime") && (
          <p style={{ textAlign: "center", color: "#ffaa00" }}>
            {mayRename(player)
              ? t("Attention! You are consuming your free username change!")
              : t("You have already used your free username change.")}
          </p>
        )}
        {mayRename(player) && <UsernameForm playerId={player.id} />}
      </div>
    </SettingsLayout>
  );
};

const UsernameForm = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const { showAfter } = useMessages();
  const navigate = useNavigate();
  const rename = useRename();
  const showFailure = useFailureMessage<RenameRefusal>({
    ...useAccountRefusals(),
    no_free_username_change: t("You have already used your free username change."),
  });
  return (
    <Form
      fields={["username"]}
      busy={rename.isPending || rename.isSuccess}
      onSubmit={({ username }) => {
        rename.mutate(username, {
          onSuccess: () => {
            const toProfile = navigate({ to: "/u/$user", params: { user: String(playerId) } });
            showAfter(toProfile, "success", t("Username changed"));
          },
          onError: showFailure,
        });
      }}
    >
      <Field
        label={<RichText text="Username (2 to 15 characters, alphanumeric, spaces, <code>_[]-</code>)" />}
        name="username"
        type="text"
        autoComplete="username"
        placeholder={t("Username")}
        pattern={usernamePattern}
        required
      />
      <div className="ui divider" />
      <SubmitButton>{t("Save")}</SubmitButton>
    </Form>
  );
};
