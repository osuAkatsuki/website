import { useId } from "react";
import type { ChangeClanRefusal, OwnClan } from "#/api/clans";
import { ActionButton } from "#/components/ActionButton";
import { Field } from "#/components/Field";
import { Form } from "#/components/Form";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { SelectField } from "#/components/SelectField";
import { useClanRefusals } from "#/components/useClanRefusals";
import { joinPolicies } from "#/domain/clans";
import { may } from "#/domain/privileges";
import { useI18n } from "#/i18n/I18n";
import { useChangeClan } from "#/queries/clans";
import { usePlayer } from "#/queries/session";
import "#/styles/buttons.css";
import "./ClanForm.css";

/** What others see of a clan, and who can join it. */
export const ClanForm = ({ clan }: { clan: OwnClan }) => {
  const { t } = useI18n();
  const formId = useId();
  const mayHaveBackground = may(usePlayer(), "haveClanBackground");
  const { show } = useMessages();
  const { mutate: change, isPending } = useChangeClan();
  const showFailure = useFailureMessage<ChangeClanRefusal>(useClanRefusals());

  return (
    <>
      <Form
        id={formId}
        fields={["name", "tag", "description", "status", "background"]}
        busy={isPending}
        onSubmit={({ status, background, ...texts }) => {
          change(
            { ...texts, status: Number(status), ...(mayHaveBackground && { background }) },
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
        {mayHaveBackground && (
          <Field
            label={t("Background URL")}
            name="background"
            type="url"
            placeholder={t("Background URL")}
            defaultValue={clan.background}
            maxLength={1024}
          />
        )}
      </Form>
      <div className="clan-form-save">
        <ActionButton type="submit" form={formId} className="btn-primary btn-small" busy={isPending}>
          {t("Save")}
        </ActionButton>
      </div>
    </>
  );
};
