import { Link } from "@tanstack/react-router";
import { ActionButton } from "#/components/ActionButton";
import { Loading } from "#/components/Loading";
import { may } from "#/domain/privileges";
import { adminPanelUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useChangeFriendship, useFriendship } from "#/queries/friends";
import { useSession } from "#/queries/session";
import { useFailureMessage } from "#/components/Messages";
import "./ProfileActions.css";

/** What whoever looks at the profile can do. */
export const ProfileActions = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const viewer = useSession();
  if (!viewer) return null;
  return (
    <div className="profile-actions">
      {viewer.id === playerId ? (
        <Link
          to="/settings"
          className="ui teal button action-button"
          title={t("Go to settings")}
          aria-label={t("Go to settings")}
        >
          <i className="fa-solid fa-pen-to-square" />
        </Link>
      ) : (
        <Loading
          placeholder={<ActionButton className="ui button action-button" aria-label={t("Loading...")} busy />}
        >
          <FriendButton playerId={playerId} />
        </Loading>
      )}
      {may(viewer, "manageUsers") && (
        <>
          <a
            href={adminPanelUrl("player", playerId)}
            target="_blank"
            rel="noreferrer"
            title={t("Edit user")}
            aria-label={t("Edit user")}
            className="ui purple button action-button"
          >
            <i className="fa-solid fa-folder-open" />
          </a>
          <a
            href={adminPanelUrl("username", playerId)}
            target="_blank"
            rel="noreferrer"
            title={t("Edit username")}
            aria-label={t("Edit username")}
            className="ui red button action-button"
          >
            <i className="fa-solid fa-book" />
          </a>
        </>
      )}
    </div>
  );
};

/** Adds the player to one's friends, or removes them. */
const FriendButton = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const friendship = useFriendship(playerId);
  const { mutate: changeFriendship, isPending } = useChangeFriendship(playerId);
  const showFailure = useFailureMessage({});
  const { colour, icon, title } = {
    none: { colour: "blue", icon: "fa-user-plus", title: t("Add friend") },
    friend: { colour: "green", icon: "fa-user-times", title: t("Remove friend") },
    mutual: { colour: "red", icon: "fa-user-friends", title: t("Unmutual friend") },
  }[friendship];
  return (
    <ActionButton
      className={`ui ${colour} button action-button`}
      title={title}
      aria-label={title}
      busy={isPending}
      onClick={() => {
        changeFriendship(friendship, { onError: showFailure });
      }}
    >
      <i className={`fas ${icon}`} />
    </ActionButton>
  );
};
