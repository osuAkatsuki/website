import { useState } from "react";
import type { CredentialsRefusal } from "#/api/settings";
import { Field } from "#/components/Field";
import { Form } from "#/components/Form";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { SettingsLayout } from "#/components/SettingsLayout";
import { SubmitButton } from "#/components/SubmitButton";
import { useAccountRefusals } from "#/components/useAccountRefusals";
import { useI18n } from "#/i18n/I18n";
import { usePlayer } from "#/queries/session";
import { useSaveCredentials, useSettings } from "#/queries/settings";

export const PasswordSettings = () => {
  const { t } = useI18n();
  const { show } = useMessages();
  const save = useSaveCredentials();
  const settings = useSettings();
  // What's in the field if nobody changes it. The settings can be loaded again meanwhile, with another one.
  const [email, setEmail] = useState(settings.email);
  const [newPassword, setNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const showFailure = useFailureMessage<CredentialsRefusal>({
    ...useAccountRefusals(),
    email_taken: t("This email is already in use!"),
    too_many_email_changes: t(
      "You can only change your email address a few times a day. Please try again tomorrow.",
    ),
  });

  return (
    <SettingsLayout title={t("Email & Password")} player={usePlayer()}>
      <section className="info-card">
        <Form
          fields={["email"]}
          busy={save.isPending}
          onSubmit={(values) => {
            save.mutate(
              {
                email: values.email === email ? "" : values.email,
                new_password: newPassword,
                current_password: currentPassword,
              },
              {
                onSuccess: () => {
                  setEmail(values.email);
                  setNewPassword("");
                  setCurrentPassword("");
                  show("success", t("Your settings have been saved."));
                },
                onError: showFailure,
              },
            );
          }}
        >
          <Field
            label={t("Email")}
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={email}
            required
          />
          <Field
            label={t("New password (leave blank if you don't want to change it)")}
            name="new_password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value);
            }}
          />
          <Field
            label={t("Current password")}
            name="current_password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value);
            }}
            required
          />
          <SubmitButton>{t("Save")}</SubmitButton>
        </Form>
      </section>
    </SettingsLayout>
  );
};
