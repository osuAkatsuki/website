import { Link } from "@tanstack/react-router";
import { type CSSProperties, Suspense } from "react";
import { preload } from "react-dom";
import type { Background, Profile } from "#/api/profile";
import { Flag } from "#/components/Flag";
import { TimeAgo } from "#/components/TimeAgo";
import { useTimeZone } from "#/components/useTimeZone";
import { isColour } from "#/domain/colours";
import { countryName } from "#/domain/countries";
import { nameWidth } from "#/domain/names";
import { may } from "#/domain/privileges";
import { formatExactTime, formatMonth } from "#/domain/time";
import { avatarUrl, profileBackgroundUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { useIsOnline } from "#/queries/profile";
import { Badges } from "./Badges";
import { ProfileActions } from "./ProfileActions";
import "./ProfileHeader.css";
import "./UserTitle.css";

interface ProfileHeaderProps {
  profile: Profile;
}

/** Who a player is, on the background that supporters can choose, or else on their blurred avatar. */
export const ProfileHeader = ({ profile }: ProfileHeaderProps) => {
  const { id, background } = profile;
  const shownBackground = background && may(profile, "haveProfileBackground") ? background : undefined;
  const picture = shownBackground && pictureOf(shownBackground);
  const colour = shownBackground && colourOf(shownBackground);
  // It's the biggest thing on the page, and browsers would only find it after the styles.
  if (picture) preload(picture, { as: "image", fetchPriority: "high" });
  return (
    <section
      className={`profile-hero${picture ? " profile-hero-picture" : ""}`}
      style={picture ? customProperty("--user-bg", `url("${picture}")`) : colour}
    >
      {!picture && !colour && (
        <img src={avatarUrl(id)} alt="" className="profile-hero-backdrop" aria-hidden="true" />
      )}
      <div className="profile-hero-content">
        <img src={avatarUrl(id)} alt="" className="profile-avatar" width="138" height="138" />
        <div className="profile-identity">
          <NameAndTitle profile={profile} />
          <div className="profile-meta">
            <Country code={profile.country} />
            {/* Not in a `Loading`, as nobody sees that it's missing. */}
            <Suspense fallback={<OnlineStatus online={null} lastSeen={profile.latest_activity} />}>
              <LoadedOnlineStatus playerId={id} lastSeen={profile.latest_activity} />
            </Suspense>
            <Joined date={new Date(profile.registered_on)} />
          </div>
          <Badges
            badges={profile.badges ?? []}
            monthsOfPremium={profile.akatsuki_plus_months ?? 0}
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

/** The month, and everything about the time when somebody points at it, as with `TimeAgo`. */
const Joined = ({ date }: { date: Date }) => {
  const { t, language } = useI18n();
  const timeZone = useTimeZone();
  return (
    // The server doesn't know the visitor's time zone.
    <time
      dateTime={date.toISOString()}
      title={formatExactTime(date, language, timeZone)}
      suppressHydrationWarning
    >
      {t("Joined {{ date }}", { date: formatMonth(date, language, timeZone) })}
    </time>
  );
};

interface StatusProps {
  playerId: number;
  /** When they were last online */
  lastSeen: string;
}

/** If the game's server doesn't say, when they were last online is what's known. */
const LoadedOnlineStatus = ({ playerId, lastSeen }: StatusProps) => (
  <OnlineStatus online={useIsOnline(playerId) ?? false} lastSeen={lastSeen} />
);

/** Online, or when they were. While that loads, it only takes the space, so that nothing next to it moves. */
const OnlineStatus = ({ online, lastSeen }: { online: boolean | null; lastSeen: string }) => {
  const { t } = useI18n();
  return (
    <span
      className={`online-status${online ? " online" : ""}`}
      style={online === null ? { visibility: "hidden" } : undefined}
    >
      {online ? (
        t("Online")
      ) : (
        <RichText text="Last seen {{ time }}" values={{ time: <TimeAgo date={new Date(lastSeen)} /> }} />
      )}
    </span>
  );
};
