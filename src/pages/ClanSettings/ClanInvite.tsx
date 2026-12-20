import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { useGenerateInvite } from "#/queries/clans";
import "./ClanInvite.css";

/** What the owner can give to players who should be able to join. */
export const ClanInvite = ({ invite }: { invite: string }) => {
  const { t } = useI18n();
  const { mutate: generate, isPending, isSuccess: isNew } = useGenerateInvite();
  const showFailure = useFailureMessage({});
  return (
    <div className="centered">
      <div className="ui one item menu">
        <input
          className={`item clan-invite${isNew ? " new" : ""}`}
          aria-label={t("Invite")}
          type="text"
          value={invite || t("No Invite")}
          readOnly
        />
      </div>
      <ActionButton
        className="ui green button"
        busy={isPending}
        onClick={() => {
          generate(undefined, { onError: showFailure });
        }}
      >
        {t("Generate a new invite!")}
      </ActionButton>
    </div>
  );
};
