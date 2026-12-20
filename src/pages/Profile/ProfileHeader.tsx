import { Link } from "@tanstack/react-router";
import { type CSSProperties, Suspense } from "react";
import { preload } from "react-dom";
import type { PlaysChoice } from "#/api/playerScores";
import type { Background, Profile } from "#/api/profile";
import { Flag } from "#/components/Flag";
import { TimeAgo } from "#/components/TimeAgo";
import { isColour } from "#/domain/colours";
import { countryName } from "#/domain/countries";
import { nameWidth } from "#/domain/names";
import { may } from "#/domain/privileges";
import { avatarUrl, profileBackgroundUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { useIsOnline } from "#/queries/profile";
import { Badges } from "./Badges";
import { ProfileActions } from "./ProfileActions";
import { Ranks } from "./Ranks";
import "./ProfileHeader.css";
import "./UserTitle.css";

interface ProfileHeaderProps {
  profile: Profile;
  choice: PlaysChoice;
}

/** Who a player is, on top of the background that supporters can choose. */
export const ProfileHeader = ({ profile, choice }: ProfileHeaderProps) => {
  const { id, background } = profile;
  const shownBackground = background && may(profile, "haveProfileBackground") ? background : undefined;
  const picture = shownBackground && pictureOf(shownBackground);
  // It's the biggest thing on the page, and browsers would only find it after the styles.
  if (picture) preload(picture, { as: "image", fetchPriority: "high" });
  return (
    <div className="profile-info-container">
      <div
        className={picture ? "profile-heading-image" : "profile-heading-solid"}
        style={
          picture
            ? customProperty("--user-bg", `url("${picture}")`)
            : shownBackground && colourOf(shownBackground)
        }
      >
        <div className="profile-heading-customisation" />
        <div className="profile-info">
          <div className="ui grid">
            <div className="row">
              <div className="avatar-column column">
                <img src={avatarUrl(id)} alt="" className="profile-avatar" width="140" height="140" />
              </div>
              <div className="profile-details column">
                <NameAndTitle profile={profile} />
                <div className="profile-smaller-section">
                  <Country code={profile.country} />
                  {/* Not in a `Loading`, as nobody sees that it's missing. */}
                  <Suspense fallback={<OnlineStatus online={null} />}>
                    <LoadedOnlineStatus playerId={id} />
                  </Suspense>
                </div>
                <div className="column bottom-column">
                  <Badges badges={profile.badges ?? []} customBadge={profile.custom_badge} />
                  <div className="profile-dates">
                    <div className="psmaller-text">
                      <RichText
                        text="Player since: <b>{{ time }}</b>"
                        values={{ time: <TimeAgo date={new Date(profile.registered_on)} /> }}
                      />
                    </div>
                    <div className="psmaller-text">
                      <RichText
                        text="Last seen: <b>{{ time }}</b>"
                        values={{ time: <TimeAgo date={new Date(profile.latest_activity)} /> }}
                      />
                    </div>
                  </div>
                  <ProfileActions playerId={id} />
                </div>
              </div>
              <div className="ranks-column column">
                <Ranks profile={profile} choice={choice} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const pictureOf = ({ type, value, time }: Background) =>
  type === 1 || type === 3 ? profileBackgroundUrl(value, time) : undefined;

const colourOf = ({ type, value }: Background) =>
  type === 2 && isColour(value) ? customProperty("--user-bg", value) : undefined;

const customProperty = (name: `--${string}`, value: string | number) => ({ [name]: value }) as CSSProperties;

const NameAndTitle = ({ profile: { username, clan, user_title: title } }: { profile: Profile }) => {
  const shownName = clan.id ? `${clan.tag} ${username}` : username;
  return (
    <div className="profile-user-info">
      <h1 className="profile-username" style={customProperty("--name-width", nameWidth(shownName))}>
        {clan.id !== 0 && (
          <>
            <Link to="/c/$clan" params={{ clan: String(clan.id) }} title={clan.name}>
              {clan.tag}
            </Link>{" "}
          </>
        )}
        {username}
      </h1>
      {title.title && <div className={`profile-label label-${title.id}`}>{title.title}</div>}
    </div>
  );
};

const Country = ({ code }: { code: string }) => {
  const { language } = useI18n();
  const name = countryName(code, language);
  // We only know it after a player's first login.
  if (!name) return null;
  return (
    <div className="profile-country">
      <Flag country={code} className="pflag" decorative />
      <div className="profile-country-name">{name}</div>
    </div>
  );
};

const LoadedOnlineStatus = ({ playerId }: { playerId: number }) => (
  <OnlineStatus online={useIsOnline(playerId)} />
);

/** If we don't know, it only takes the space, so that nothing next to it moves. */
const OnlineStatus = ({ online }: { online: boolean | null }) => {
  const { t } = useI18n();
  return (
    <div className="online-status" style={online === null ? { visibility: "hidden" } : undefined}>
      <i className={`${online ? "green" : "red"} circle icon`} />
      {online ? t("Online") : t("Offline")}
    </div>
  );
};
