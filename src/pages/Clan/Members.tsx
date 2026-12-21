import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import type { Clan, ClanStatsChoice, RankedMember } from "#/api/clans";
import { ChosenPart } from "#/components/ChosenPart";
import { Flag } from "#/components/Flag";
import { LoadingRows } from "#/components/Loading";
import { formatNumber, formatPercent } from "#/domain/format";
import { avatarUrl } from "#/domain/urls";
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
      >
        {(shown) => <RankedMembers clan={clan} choice={shown} />}
      </ChosenPart>
      {clan.members.length < 2 && (
        <p className="clan-empty">{t("No members in this clan. Maybe invite someone?")}</p>
      )}
    </section>
  );
};

const RankedMembers = ({ clan, choice }: MembersProps) => {
  const members = useRankedMembers(choice);
  const most = members[0]?.chosen_mode.pp ?? 0;
  return (
    <ol className="clan-members">
      {members.map((player) => (
        <Member
          key={player.id}
          player={player}
          share={most > 0 ? player.chosen_mode.pp / most : 0}
          isOwner={player.id === clan.owner}
          choice={choice}
        />
      ))}
    </ol>
  );
};

interface MemberProps {
  player: RankedMember;
  /** How much pp they have compared to the first, up to 1 */
  share: number;
  isOwner: boolean;
  choice: ClanStatsChoice;
}

const Member = ({ player: { id, username, country, chosen_mode }, share, isOwner, choice }: MemberProps) => {
  const { t } = useI18n();
  const { pp, accuracy, global_leaderboard_rank: rank } = chosen_mode;
  return (
    <li>
      <Link
        to="/u/$user"
        params={{ user: String(id) }}
        search={{ mode: choice.mode, rx: choice.variant }}
        className={`clan-member${pp > 0 ? "" : " clan-member-idle"}`}
        style={{ "--share": share } as CSSProperties}
      >
        <img
          src={avatarUrl(id)}
          className="clan-member-avatar"
          width="44"
          height="44"
          loading="lazy"
          alt=""
        />
        <span className="clan-member-player">
          <span className="clan-member-name">
            <span>{username}</span>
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
          <span className="clan-member-details">
            <span>{accuracy > 0 ? formatPercent(accuracy) : "–"}</span>
            {rank !== null && <span title={t("Global Rank")}>#{formatNumber(rank)}</span>}
          </span>
        </span>
        <span className="clan-member-pp">
          {formatNumber(pp)}pp
          <span className="clan-member-share" />
        </span>
      </Link>
    </li>
  );
};
