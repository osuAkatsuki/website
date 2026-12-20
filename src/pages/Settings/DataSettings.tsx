import type { ExportRefusal } from "#/api/dataExport";
import { Field } from "#/components/Field";
import { Form } from "#/components/Form";
import { useFailureMessage } from "#/components/Messages";
import { SettingsLayout } from "#/components/SettingsLayout";
import { SubmitButton } from "#/components/SubmitButton";
import { useAccountRefusals } from "#/components/useAccountRefusals";
import { RichText, useI18n } from "#/i18n/I18n";
import { useExportData } from "#/queries/dataExport";
import { usePlayer } from "#/queries/session";

/** Lets the browser download something as a file. */
const saveFile = (content: Blob, name: string) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(content);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const DataSettings = () => {
  const { t } = useI18n();
  const player = usePlayer();
  const exportData = useExportData();
  const showFailure = useFailureMessage<ExportRefusal>({
    ...useAccountRefusals(),
    too_many_exports: t("You can only download your data a few times a day. Please try again tomorrow."),
    busy: t("We're busy preparing somebody else's data. Please try again in a minute."),
  });

  return (
    <SettingsLayout title={t("Your data")} player={player}>
      <div className="ui segment">
        <h2 className="ui medium header">{t("Download your data")}</h2>
        <p>
          {t(
            "Get a copy of what we store about your account, such as your scores, statistics and messages. It's a zip file that also explains what's in it and what isn't.",
          )}
        </p>
        <p>
          {t(
            "It contains private messages and IP addresses, so be careful who you share it with. If you have many scores, it can take up to a minute before the download starts.",
          )}
        </p>
        <Form
          fields={["password"]}
          busy={exportData.isPending}
          onSubmit={({ password }) => {
            exportData.mutate(password, {
              onSuccess: (archive) => {
                saveFile(archive, `akatsuki-data-${player.id}.zip`);
              },
              onError: showFailure,
            });
          }}
        >
          <Field
            label={t("Current password")}
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <SubmitButton>{t("Download")}</SubmitButton>
        </Form>
      </div>
      <div className="ui segment">
        <h2 className="ui medium header">{t("Delete your account")}</h2>
        <p>
          <RichText text="Write to support@akatsuki.gg or open a ticket on our <a href='/discord'>Discord server</a>. Our <a href='/doc/privacy'>privacy policy</a> explains what we delete and what we keep." />
        </p>
      </div>
    </SettingsLayout>
  );
};
