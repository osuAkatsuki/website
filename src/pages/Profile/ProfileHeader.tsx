import { Link } from "@tanstack/react-router";
import { type CSSProperties, Suspense } from "react";
import { preload } from "react-dom";
import type { PlaysChoice } from "#/api/playerScores";
import { type Background, type Profile, statisticsOf } from "#/api/profile";
import { Flag } from "#/components/Flag";
import { TimeAgo } from "#/components/TimeAgo";
import { useTimeZone } from "#/components/useTimeZone";
import { isColour } from "#/domain/colours";
import { countryName, isKnownCountry } from "#/domain/countries";
import { formatNumber } from "#/domain/format";
import { nameWidth } from "#/domain/names";
import { may } from "#/domain/privileges";
import { formatExactTime, formatMonth } from "#/domain/time";
import { avatarUrl, profileBackgroundUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { useIsOnline } from "#/queries/profile";
import { Badges } from "./Badges";
import "./ProfileHeader.css";
import "./UserTitle.css";

interface ProfileHeaderProps {
  profile: Profile;
  choice: PlaysChoice;
}

/** Who a player is, on the background that supporters can choose, with their ranks in the chosen mode. */
export const ProfileHeader = ({ profile, choice }: ProfileHeaderProps) => {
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
            customBadge={profile.custom_badge}
            tournamentBadges={profile.tbadges ?? []}
          />
        </div>
        <Ranks profile={profile} choice={choice} />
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

/** The player's global rank and the one in their country, which leads to their country's leaderboard. */
const Ranks = ({ profile, choice }: ProfileHeaderProps) => {
  const { t, language } = useI18n();
  const statistics = statisticsOf(profile, choice.mode, choice.variant);
  const rank = (value: number | null) => (value === null ? t("N/A") : `#${formatNumber(value)}`);
  return (
    <div className="profile-hero-ranks">
      <div className="profile-hero-rank">
        <span>{t("Global")}</span>
        <b>{rank(statistics.global_leaderboard_rank)}</b>
      </div>
      {isKnownCountry(profile.country) && (
        <Link
          to="/leaderboard"
          search={{ mode: choice.mode, rx: choice.variant, country: profile.country.toLowerCase() }}
          className="profile-hero-rank"
        >
          <span>{countryName(profile.country, language)}</span>
          <b>{rank(statistics.country_leaderboard_rank)}</b>
        </Link>
      )}
    </div>
  );
};
