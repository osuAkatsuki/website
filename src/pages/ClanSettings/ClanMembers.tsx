import { Link } from "@tanstack/react-router";
import type { Clan } from "#/api/clans";
import { ActionButton } from "#/components/ActionButton";
import { Flag } from "#/components/Flag";
import { useFailureMessage } from "#/components/Messages";
import { useI18n } from "#/i18n/I18n";
import { useClan, useKickMember, useTransferClan } from "#/queries/clans";
import "./ClanMembers.css";

/** The members besides the owner, who can kick them or make them the owner. */
export const ClanMembers = ({ clanId }: { clanId: number }) => {
  const { t } = useI18n();
  const { owner, members } = useClan(clanId);
  const others = members.filter(({ id }) => id !== owner);
  if (others.length === 0) return null;
  return (
    <>
      <h2 className="clan-heading members">{t("Members: {{ count }}", { count: others.length })}</h2>
      <div className="clan-members">
        {others.map((member) => (
          <Member key={member.id} member={member} />
        ))}
      </div>
    </>
  );
};

const Member = ({ member: { id, username, country } }: { member: Clan["members"][number] }) => {
  const { t } = useI18n();
  const transfer = useTransferClan();
  const kick = useKickMember();
  const showFailure = useFailureMessage({});
  const busy = transfer.isPending || kick.isPending;

  const ask = (question: string, { mutate }: typeof kick) => {
    if (window.confirm(question)) mutate(id, { onError: showFailure });
  };

  return (
    <div className="ui fluid card">
      <div className="content">
        <Link className="header" to="/u/$user" params={{ user: String(id) }}>
          <Flag country={country} decorative />
          {username}
        </Link>
        <div className="clan-member-actions">
          <ActionButton
            className="ui green button"
            busy={busy}
            onClick={() => {
              ask(
                t("Do you want to make {{ name }} the owner of your clan? Only they can undo this.", {
                  name: username,
                }),
                transfer,
              );
            }}
          >
            {t("Transfer Ownership")}
          </ActionButton>
          <ActionButton
            className="ui green button"
            busy={busy}
            onClick={() => {
              ask(t("Do you want to kick {{ name }} from your clan?", { name: username }), kick);
            }}
          >
            {t("Kick")}
          </ActionButton>
        </div>
      </div>
    </div>
  );
};
