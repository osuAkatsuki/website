import { Link } from "@tanstack/react-router";
import { ActionButton } from "#/components/ActionButton";
import { Loading } from "#/components/Loading";
import { formatNumber } from "#/domain/format";
import { may } from "#/domain/privileges";
import { adminPanelUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useChangeFriendship, useFriendship } from "#/queries/friends";
import { useSession } from "#/queries/session";
import { useFailureMessage } from "#/components/Messages";
import "#/styles/buttons.css";
import "./ProfileActions.css";

interface ProfileActionsProps {
  playerId: number;
  followers: number;
}

/** What whoever looks at the profile can do, and how many follow the player, next to the mode bar. */
export const ProfileActions = ({ playerId, followers }: ProfileActionsProps) => {
  const { t } = useI18n();
  const viewer = useSession();
  return (
    <div className="profile-actions">
      {viewer &&
        (viewer.id === playerId ? (
          <Link to="/settings" className="btn-secondary btn-small">
            <i className="fa-solid fa-pen-to-square" aria-hidden="true" />
            {t("Settings")}
          </Link>
        ) : (
          <Loading
            placeholder={
              <ActionButton className="btn-primary btn-small" busy>
                {t("Add friend")}
              </ActionButton>
            }
          >
            <FriendButton playerId={playerId} />
          </Loading>
        ))}
      {may(viewer, "manageUsers") && (
        <>
          <a
            href={adminPanelUrl("player", playerId)}
            target="_blank"
            rel="noreferrer"
            title={t("Edit user")}
            aria-label={t("Edit user")}
            className="btn-secondary btn-small"
          >
            <i className="fa-solid fa-folder-open" aria-hidden="true" />
          </a>
          <a
            href={adminPanelUrl("username", playerId)}
            target="_blank"
            rel="noreferrer"
            title={t("Edit username")}
            aria-label={t("Edit username")}
            className="btn-secondary btn-small"
          >
            <i className="fa-solid fa-book" aria-hidden="true" />
          </a>
        </>
      )}
      <p className="profile-followers">{t("{{ count }} followers", { count: formatNumber(followers) })}</p>
    </div>
  );
};

/** Adds the player to one's friends, or removes them. */
const FriendButton = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const friendship = useFriendship(playerId);
  const { mutate: changeFriendship, isPending } = useChangeFriendship(playerId);
  const showFailure = useFailureMessage({});
  // As in the mockup, adding has a plus in its text, and the others an icon.
  const { look, content } = {
    none: { look: "btn-primary", content: `+ ${t("Add friend")}` },
    friend: {
      look: "btn-secondary",
      content: (
        <>
          <i className="fa-solid fa-user-check" aria-hidden="true" />
          {t("Remove friend")}
        </>
      ),
    },
    mutual: {
      look: "btn-secondary",
      content: (
        <>
          <i className="fa-solid fa-user-group" aria-hidden="true" />
          {t("Unmutual friend")}
        </>
      ),
    },
  }[friendship];
  return (
    <ActionButton
      className={`${look} btn-small`}
      busy={isPending}
      onClick={() => {
        changeFriendship(friendship, { onError: showFailure });
      }}
    >
      {content}
    </ActionButton>
  );
};
