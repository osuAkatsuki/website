import type { PlayerScore, PlaysChoice } from "#/api/playerScores";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { usePinScore } from "#/queries/playerScores";

interface PinButtonProps {
  score: PlayerScore;
  choice: PlaysChoice;
}

/** Puts one of your scores on top of your profile, or takes it away from there. */
export const PinButton = ({ score: { id, pinned }, choice }: PinButtonProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const { mutateAsync: pin, isPending } = usePinScore(choice);
  const label = pinned ? t("Unpin Score") : t("Pin Score");

  const change = () => {
    // The button can be gone by then, with a score that isn't pinned anymore.
    pin({ id, pinned: !pinned }).then(() => {
      show("success", pinned ? t("Score unpinned.") : t("Score pinned."));
    }, showFailure);
  };

  return (
    <ActionButton className="plain" title={label} aria-label={label} busy={isPending} onClick={change}>
      <i className="pin icon" />
    </ActionButton>
  );
};
