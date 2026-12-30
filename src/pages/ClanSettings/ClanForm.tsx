import type { ChangeClanRefusal, OwnClan } from "#/api/clans";
import { Field } from "#/components/Field";
import { Form } from "#/components/Form";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { SelectField } from "#/components/SelectField";
import { SubmitButton } from "#/components/SubmitButton";
import { useClanRefusals } from "#/components/useClanRefusals";
import { joinPolicies } from "#/domain/clans";
import { useI18n } from "#/i18n/I18n";
import { useChangeClan } from "#/queries/clans";

/** What others see of a clan, and who can join it. */
export const ClanForm = ({ clan }: { clan: OwnClan }) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const { mutate: change, isPending } = useChangeClan();
  const showFailure = useFailureMessage<ChangeClanRefusal>(useClanRefusals());

  return (
    <Form
      fields={["name", "tag", "description", "status"]}
      busy={isPending}
      onSubmit={({ status, ...texts }) => {
        change(
          { ...texts, status: Number(status) },
          {
            onSuccess: () => {
              show("success", t("Clan Settings have been saved."));
            },
            onError: showFailure,
          },
        );
      }}
    >
      <Field
        label={t("Clan Name (2 to 15 characters)")}
        name="name"
        type="text"
        defaultValue={clan.name}
        required
      />
      <Field
        label={t("Clan Tag (1 to 8 characters)")}
        name="tag"
        type="text"
        defaultValue={clan.tag}
        required
      />
      <Field
        label={t("Description")}
        name="description"
        type="text"
        placeholder={t("Description")}
        defaultValue={clan.description}
        maxLength={256}
      />
      <SelectField label={t("Invite Policy")} name="status" defaultValue={clan.status}>
        <option value={joinPolicies.closed}>{t("Closed")}</option>
        <option value={joinPolicies.open}>{t("Open")}</option>
        <option value={joinPolicies.inviteOnly}>{t("Invite Only")}</option>
      </SelectField>
      <SubmitButton>{t("Save")}</SubmitButton>
    </Form>
  );
};
