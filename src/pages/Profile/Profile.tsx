import type { CSSProperties } from "react";
import type { PlaysChoice } from "#/api/playerScores";
import type { Profile as ProfileOfPlayer } from "#/api/profile";
import { Bbcode } from "#/components/Bbcode";
import { Content } from "#/components/Content";
import { EmptyState } from "#/components/EmptyState";
import { Loading, LoadingRows } from "#/components/Loading";
import { ModeBar } from "#/components/ModeBar";
import { isColour } from "#/domain/colours";
import { useI18n } from "#/i18n/I18n";
import { useUserpage } from "#/queries/profile";
import { AccountNotices } from "./AccountNotices";
import { Achievements } from "./Achievements";
import { DanRanks } from "./DanRanks";
import { PinnedScores } from "./PinnedScores";
import { PlayerDetails } from "./PlayerDetails";
import { PlayerOverview } from "./PlayerOverview";
import { ProfileHeader } from "./ProfileHeader";
import { Scores } from "./Scores";
import "#/styles/hero.css";
import "#/styles/cards.css";
import "./Profile.css";

interface ProfileProps {
  profile: ProfileOfPlayer;
  /** The mode that was chosen. */
  choice: PlaysChoice;
}

/**
 * Who the player is, and then what they did in the chosen mode: the numbers that matter most, their history, their own
 * page, the scores that they pinned and the rest, with the rest of the numbers and their medals next to them.
 */
export const Profile = ({ profile, choice }: ProfileProps) => (
  <Content>
    <div className="homepage-main wide-main profile-main" {...accentOf(profile)}>
      <ProfileHeader profile={profile} />
      <div className="profile-mode-row">
        <ModeBar
          chosen={choice}
          linkTo={({ mode, variant }) => ({
            to: "/u/$user",
            params: { user: String(profile.id) },
            search: { mode, rx: variant },
          })}
        />
      </div>
      <AccountNotices profile={profile} />
      <PlayerOverview profile={profile} choice={choice} />
      <div className="profile-columns">
        <div className="profile-column in-order">
          <Userpage playerId={profile.id} />
          <PinnedScores choice={choice} />
          <Scores choice={choice} />
        </div>
        <div className="profile-column profile-side in-order">
          <PlayerDetails profile={profile} choice={choice} />
          <DanRanks choice={choice} />
          <Achievements choice={choice} />
        </div>
      </div>
    </div>
  </Content>
);

/** The colour that the player chose. What isn't one must not get into the styles. */
const accentOf = ({ accent_colour: colour = "" }: ProfileOfPlayer) =>
  isColour(colour) ? { "data-accent": "", style: { "--chosen-accent": colour } as CSSProperties } : {};

const Userpage = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  return (
    <section className="info-card profile-userpage">
      <h2>{t("me!")}</h2>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it can be scrolled, also with the keyboard */}
      <div id="userpage-content" role="region" aria-label={t("Userpage")} tabIndex={0}>
        <Loading placeholder={<LoadingRows rows={4} />}>
          <UserpageContent playerId={playerId} />
        </Loading>
      </div>
    </section>
  );
};

const UserpageContent = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const { html } = useUserpage(playerId);
  return html ? (
    <Bbcode html={html} />
  ) : (
    <EmptyState title={t("No userpage set")} description={t("This user hasn't written anything yet")} />
  );
};
