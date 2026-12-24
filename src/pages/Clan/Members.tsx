import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import type { Clan, ClanStatsChoice, RankedMember } from "#/api/clans";
import { ChosenPart } from "#/components/ChosenPart";
import { Flag } from "#/components/Flag";
import { LoadingRows } from "#/components/Loading";
import { PlusMark } from "#/components/PlusMark";
import { formatNumber, formatPercent } from "#/domain/format";
import { smallAvatarUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useRankedMembers } from "#/queries/clans";
import "./Members.css";

interface MembersProps {
  clan: Clan;
  choice: ClanStatsChoice;
}

/** Everybody in the clan, with who has the most pp in the mode first. */
export const Members = ({ clan, choice }: MembersProps) => {
  const { t } = useI18n();
  return (
    <section className="info-card">
      <h2>
        {t("Members")} <span className="clan-count">{clan.members.length}</span>
      </h2>
      <ChosenPart
        choice={choice}
        placeholder={<LoadingRows rows={clan.members.length} className="loading-clan-members" />}
        failed={<MemberList members={clan.members} owner={clan.owner} choice={choice} />}
      >
        {(shown) => <RankedMembers clan={clan} choice={shown} />}
      </ChosenPart>
    </section>
  );
};

const RankedMembers = ({ clan, choice }: MembersProps) => {
  const privileges = new Map(clan.members.map((member) => [member.id, member.privileges]));
  const members = useRankedMembers(choice).map((member) => ({
    ...member,
    privileges: privileges.get(member.id) ?? 0,
  }));
  return <MemberList members={members} owner={clan.owner} choice={choice} />;
};

/** Their statistics are missing if they couldn't be loaded. */
type ShownMember = Pick<Clan["members"][number], "id" | "username" | "country" | "privileges"> &
  Partial<Pick<RankedMember, "chosen_mode">>;

interface MemberListProps {
  members: readonly ShownMember[];
  /** The owner's ID */
  owner: number;
  choice: ClanStatsChoice;
}

const MemberList = ({ members, owner, choice }: MemberListProps) => {
  const most = members[0]?.chosen_mode?.pp ?? 0;
  return (
    <ol className="clan-members">
      {members.map((player) => (
        <Member key={player.id} player={player} isOwner={player.id === owner} choice={choice} mostPp={most} />
      ))}
    </ol>
  );
};

interface MemberProps {
  player: ShownMember;
  isOwner: boolean;
  choice: ClanStatsChoice;
  /** What the first member has */
  mostPp: number;
}

const Member = ({ player, isOwner, choice, mostPp }: MemberProps) => {
  const { id, username, country, chosen_mode: statistics } = player;
  const { t } = useI18n();
  return (
    <li>
      <Link
        to="/u/$user"
        params={{ user: String(id) }}
        search={{ mode: choice.mode, rx: choice.variant }}
        className={`clan-member${statistics?.pp === 0 ? " clan-member-idle" : ""}`}
      >
        <img
          src={smallAvatarUrl(id)}
          className="clan-member-avatar"
          width="44"
          height="44"
          loading="lazy"
          alt=""
        />
        <span className="clan-member-player">
          <span className="clan-member-name">
            <span>{username}</span>
            <PlusMark player={player} />
            <Flag country={country} className="clan-member-flag" />
            {isOwner && (
              <i
                className="fa-solid fa-crown"
                role="img"
                aria-label={t("Clan Owner")}
                title={t("Clan Owner")}
              />
            )}
          </span>
          {statistics && <MemberDetails statistics={statistics} />}
        </span>
        {statistics && (
          <span className="clan-member-pp">
            {formatNumber(statistics.pp)}pp
            <span
              className="clan-member-share"
              style={{ "--share": mostPp > 0 ? statistics.pp / mostPp : 0 } as CSSProperties}
            />
          </span>
        )}
      </Link>
    </li>
  );
};

const MemberDetails = ({ statistics }: { statistics: RankedMember["chosen_mode"] }) => {
  const { t } = useI18n();
  const { accuracy, global_leaderboard_rank: rank } = statistics;
  return (
    <span className="clan-member-details">
      <span>{accuracy > 0 ? formatPercent(accuracy) : "–"}</span>
      {rank !== null && <span title={t("Global Rank")}>#{formatNumber(rank)}</span>}
    </span>
  );
};
