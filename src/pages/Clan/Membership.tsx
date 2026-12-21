import { Link, useNavigate } from "@tanstack/react-router";
import type { Clan, JoinClanRefusal, LeaveClanRefusal, WayToJoin } from "#/api/clans";
import { ActionButton } from "#/components/ActionButton";
import { useFailureMessage, useMessages } from "#/components/Messages";
import { membershipAction } from "#/domain/clans";
import { may } from "#/domain/privileges";
import { adminPanelUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useJoinClan, useLeaveClan } from "#/queries/clans";
import { useSession } from "#/queries/session";
import "#/styles/buttons.css";
import "./Membership.css";

/** Lets people join or leave the clan, or says why they can't. */
export const Membership = ({ clan }: { clan: Clan }) => {
  const { t } = useI18n();
  const user = useSession();
  return (
    <div className="hero-buttons hero-buttons-row">
      <MembershipAction clan={clan} />
      {may(user, "manageUsers") && (
        <a
          className="btn-secondary"
          href={adminPanelUrl("clan", clan.id)}
          target="_blank"
          rel="noreferrer"
          title={t("View clan in admin panel")}
        >
          <i className="fa-solid fa-folder-open" aria-hidden="true" />
          {t("View on Admin Panel")}
        </a>
      )}
    </div>
  );
};

const MembershipAction = ({ clan }: { clan: Clan }) => {
  const { t } = useI18n();
  const user = useSession();
  const navigate = useNavigate();
  const { show, showAfter } = useMessages();
  const { mutate: join, isPending: joining } = useJoinClan();
  const { mutate: leave, isPending: leaving } = useLeaveClan();
  const busy = joining || leaving;
  const showFailure = useFailureMessage<JoinClanRefusal | LeaveClanRefusal>({
    already_in_a_clan: t("You're already in a Clan."),
    closed: t("You are not authorized to do this."),
    full: t("This clan is full."),
    invite_not_found: t("Invite was not found."),
    clan_not_found: t("That clan could not be found."),
    clan_changed: t("This clan has just changed, so nothing was done. Please have another look."),
  });

  const joinWith = (way: WayToJoin) => {
    join(way, {
      onSuccess: (name) => {
        show("success", t("Successfully joined {{ clan }}", { clan: name }));
      },
      onError: showFailure,
    });
  };
  const askForInvite = () => {
    const invite = window.prompt(t("Enter the Clan's Invite"))?.trim();
    if (invite) joinWith({ invite });
  };

  switch (membershipAction(clan, user)) {
    case "logIn":
      return (
        <Link className="btn-primary" to="/login">
          {t("Please login to join a clan")}
        </Link>
      );
    case "join":
      return (
        <ActionButton
          className="btn-primary"
          busy={busy}
          onClick={() => {
            joinWith({ id: clan.id });
          }}
        >
          {t("Join")}
        </ActionButton>
      );
    case "joinWithInvite":
      return (
        <ActionButton className="btn-primary" busy={busy} onClick={askForInvite}>
          {t("Ask for Invite")}
        </ActionButton>
      );
    case "leave":
      return (
        <ActionButton
          className="btn-secondary"
          busy={busy}
          onClick={() => {
            leave(
              { id: clan.id, disband: false },
              {
                onSuccess: () => {
                  show("success", t("Successfully left."));
                },
                onError: showFailure,
              },
            );
          }}
        >
          {t("Leave")}
        </ActionButton>
      );
    case "disband":
      return (
        <ActionButton
          className="btn-secondary clan-disband"
          busy={busy}
          onClick={() => {
            if (!window.confirm(t("Do you want to disband your clan? This can't be undone."))) return;
            leave(
              { id: clan.id, disband: true },
              {
                onSuccess: () => {
                  // There's no page for the clan anymore.
                  showAfter(navigate({ to: "/" }), "success", t("Successfully left."));
                },
                onError: showFailure,
              },
            );
          }}
        >
          {t("Disband")}
        </ActionButton>
      );
    case "nothingInAnotherClan":
      return <p className="clan-status">{t("Already in another Clan")}</p>;
    case "nothingClosed":
      return <p className="clan-status">{t("Closed.")}</p>;
  }
};
