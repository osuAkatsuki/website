import { Link } from "@tanstack/react-router";
import { type CSSProperties, Suspense } from "react";
import { preload } from "react-dom";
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
import "./ProfileHeader.css";
import "./UserTitle.css";

/** Who a player is, on the background that supporters can choose. It's the same in every mode. */
export const ProfileHeader = ({ profile }: { profile: Profile }) => {
  const { id, background } = profile;
  const shownBackground = background && may(profile, "haveProfileBackground") ? background : undefined;
  const picture = shownBackground && pictureOf(shownBackground);
  // It's the biggest thing on the page, and browsers would only find it after the styles.
  if (picture) preload(picture, { as: "image", fetchPriority: "high" });
  return (
    <section
      className={`profile-hero${picture ? " profile-hero-picture" : ""}`}
      style={
        picture
          ? customProperty("--user-bg", `url("${picture}")`)
          : shownBackground && colourOf(shownBackground)
      }
    >
      <div className="profile-hero-content">
        <img src={avatarUrl(id)} alt="" className="profile-avatar" width="132" height="132" />
        <div className="profile-identity">
          <NameAndTitle profile={profile} />
          <div className="profile-meta">
            <Country code={profile.country} />
            {/* Not in a `Loading`, as nobody sees that it's missing. */}
            <Suspense fallback={<OnlineStatus online={null} />}>
              <LoadedOnlineStatus playerId={id} />
            </Suspense>
            <span>
              <RichText
                text="Player since: <b>{{ time }}</b>"
                values={{ time: <TimeAgo date={new Date(profile.registered_on)} /> }}
              />
            </span>
            <span>
              <RichText
                text="Last seen: <b>{{ time }}</b>"
                values={{ time: <TimeAgo date={new Date(profile.latest_activity)} /> }}
              />
            </span>
          </div>
          <Badges
            badges={profile.badges ?? []}
            customBadge={profile.custom_badge}
            tournamentBadges={profile.tbadges ?? []}
          />
        </div>
        <ProfileActions playerId={id} followers={profile.followers} />
      </div>
    </section>
  );
};

const pictureOf = ({ type, value, time }: Background) =>
  type === 1 || type === 3 ? profileBackgroundUrl(value, time) : undefined;

const colourOf = ({ type, value }: Background) =>
  type === 2 && isColour(value) ? customProperty("--user-bg", value) : undefined;

const customProperty = (name: `--${string}`, value: string | number) => ({ [name]: value }) as CSSProperties;

const NameAndTitle = ({ profile: { username, clan, user_title: title } }: { profile: Profile }) => (
  <div className="profile-name-row">
    <h1 className="profile-name" style={customProperty("--name-width", nameWidth(username))}>
      {username}
    </h1>
    {clan.id !== 0 && (
      <Link
        to="/c/$clan"
        params={{ clan: String(clan.id) }}
        title={clan.name}
        className="profile-label profile-clan"
      >
        {clan.tag}
      </Link>
    )}
    {title.title && <span className={`profile-label label-${title.id}`}>{title.title}</span>}
  </div>
);

const Country = ({ code }: { code: string }) => {
  const { language } = useI18n();
  const name = countryName(code, language);
  // We only know it after a player's first login.
  if (!name) return null;
  return (
    <span className="profile-country">
      <Flag country={code} className="profile-flag" decorative />
      {name}
    </span>
  );
};

const LoadedOnlineStatus = ({ playerId }: { playerId: number }) => (
  <OnlineStatus online={useIsOnline(playerId)} />
);

/** If we don't know, it only takes the space, so that nothing next to it moves. */
const OnlineStatus = ({ online }: { online: boolean | null }) => {
  const { t } = useI18n();
  return (
    <span
      className={`online-status${online ? " online" : ""}`}
      style={online === null ? { visibility: "hidden" } : undefined}
    >
      {online ? t("Online") : t("Offline")}
    </span>
  );
};
