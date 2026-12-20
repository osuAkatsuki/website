import type { PlaysChoice } from "#/api/playerScores";
import type { Profile as ProfileOfPlayer } from "#/api/profile";
import { Bbcode } from "#/components/Bbcode";
import { Content } from "#/components/Content";
import { EmptyState } from "#/components/EmptyState";
import { Loading, LoadingRows } from "#/components/Loading";
import { useI18n } from "#/i18n/I18n";
import { useUserpage } from "#/queries/profile";
import { Achievements } from "./Achievements";
import { AccountNotices } from "./AccountNotices";
import { ModeBar } from "./ModeBar";
import { PlayerHistory } from "./PlayerHistory";
import { ProfileHeader } from "./ProfileHeader";
import { Scores } from "./Scores";
import { Section } from "./Section";
import { PlayerStatistics } from "./PlayerStatistics";
import "./Profile.css";

interface ProfileProps {
  profile: ProfileOfPlayer;
  /** The mode that was chosen. */
  choice: PlaysChoice;
}

export const Profile = ({ profile, choice }: ProfileProps) => (
  <Content>
    <div className="ui container margin">
      <ProfileHeader profile={profile} choice={choice} />
    </div>
    <ModeBar choice={choice} />
    <div className="ui container">
      <AccountNotices profile={profile} />
      <div className="ui stackable column grid">
        <div className="vark-info-grid wide column">
          <PlayerStatistics profile={profile} choice={choice} />
        </div>
        <div className="vark-list-grid wide column in-order">
          <PlayerHistory choice={choice} />
          <Userpage playerId={profile.id} />
          <Scores choice={choice} />
          <Achievements choice={choice} />
        </div>
      </div>
    </div>
  </Content>
);

const Userpage = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  return (
    <Section title={t("me!")} className="raised">
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it can be scrolled, also with the keyboard */}
      <div id="userpage-content" role="region" aria-label={t("Userpage")} tabIndex={0}>
        <Loading placeholder={<LoadingRows rows={4} />}>
          <UserpageContent playerId={playerId} />
        </Loading>
      </div>
    </Section>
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
