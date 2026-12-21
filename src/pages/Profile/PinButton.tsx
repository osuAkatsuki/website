import type { PlayerScore, PlaysChoice } from "#/api/playerScores";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { usePinScore } from "#/queries/playerScores";

interface PinButtonProps {
  score: PlayerScore;
  choice: PlaysChoice;
  /** After it worked. The score that it got is outdated then. */
  onDone: () => void;
}

/** Puts one of your scores on top of your profile, or takes it away from there. */
export const PinButton = ({ score: { id, pinned }, choice, onDone }: PinButtonProps) => {
  const { t } = useI18n();
  const { show } = useMessages();
  const showFailure = useFailureMessage({});
  const { mutateAsync: pin, isPending } = usePinScore(choice);

  const change = () => {
    pin({ id, pinned: !pinned }).then(() => {
      show("success", pinned ? t("Score unpinned.") : t("Score pinned."));
      onDone();
    }, showFailure);
  };

  return (
    <ActionButton className="btn-secondary btn-small" busy={isPending} onClick={change}>
      <i className="fa-solid fa-thumbtack" aria-hidden="true" />
      {pinned ? t("Unpin Score") : t("Pin Score")}
    </ActionButton>
  );
};
