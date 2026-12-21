import type { ListedPlayer } from "#/api/friends";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { useChangeFriendship } from "#/queries/friends";
import "#/styles/buttons.css";
import "./FriendButton.css";

interface FriendButtonProps {
  player: ListedPlayer;
  /** Whether the other player has already added this one, so that a click makes them friends on both sides. */
  isFollower: boolean;
}

/** Adds a player in a list to one's friends, or removes them. */
export const FriendButton = ({ player: { id, friendship }, isFollower }: FriendButtonProps) => {
  const { t } = useI18n();
  const { mutate: changeFriendship, isPending } = useChangeFriendship(id);
  const showFailure = useFailureMessage({});
  const { icon, text } = {
    none: isFollower
      ? { icon: "fa-plus friend-green", text: t("Mutual") }
      : { icon: "fa-plus friend-blue", text: t("Befriend") },
    friend: { icon: "fa-minus friend-green", text: t("Remove") },
    mutual: { icon: "fa-heart friend-red", text: t("Unmutual") },
  }[friendship];
  return (
    <ActionButton
      className="btn-secondary btn-small friend-button"
      busy={isPending}
      onClick={() => {
        changeFriendship(friendship, { onError: showFailure });
      }}
    >
      <i className={`fa-solid ${icon}`} aria-hidden="true" />
      <span>{text}</span>
    </ActionButton>
  );
};
