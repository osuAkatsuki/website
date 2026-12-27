import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { preload } from "react-dom";
import type { TrendingBeatmap } from "#/api/homepage";
import { Loading } from "#/components/Loading";
import { splitSongName } from "#/domain/beatmaps";
import { formatNumber } from "#/domain/format";
import { coverUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useOnlineCount } from "#/queries/homepage";
import { useSession } from "#/queries/session";
import "#/styles/buttons.css";
import "#/styles/pulse-dot.css";
import "./HomeHero.css";

/** What Akatsuki is and how to start, on the picture of the beatmap that's played the most this week. */
export const HomeHero = ({ beatmap }: { beatmap: TrendingBeatmap | undefined }) => {
  const { t } = useI18n();
  const cover = beatmap && coverUrl(beatmap.beatmapset_id, "cover@2x");
  // It's the biggest thing on the page, and browsers would only find it after the styles.
  if (cover) preload(cover, { as: "image", fetchPriority: "high" });
  return (
    <section className="home-hero" style={cover && ({ "--cover": `url("${cover}")` } as CSSProperties)}>
      <div className="home-hero-content">
        <div className="home-hero-intro">
          <div className="home-online">
            <Loading placeholder={null} failed={null}>
              <OnlineCount />
            </Loading>
          </div>
          <h1 className="home-hero-title">
            <img
              src="/static/images/logos/wordmark.svg"
              alt="Akatsuki"
              className="home-wordmark"
              width="1551"
              height="320"
            />
          </h1>
          <p className="home-tagline">{t("The home of relaxed gameplay")}</p>
          <NextSteps />
        </div>
        {beatmap && <MostPlayed beatmap={beatmap} />}
      </div>
    </section>
  );
};

const NextSteps = () => {
  const { t } = useI18n();
  const user = useSession();
  return (
    <div className="home-hero-buttons">
      {user ? (
        <>
          <Link to="/u/$user" params={{ user: String(user.id) }} className="btn-primary">
            {t("Profile")}
          </Link>
          <Link to="/leaderboard" className="btn-secondary">
            {t("Leaderboards")}
          </Link>
        </>
      ) : (
        <>
          <Link to="/register" className="btn-primary">
            {t("Get Started")}
          </Link>
          <Link to="/doc/$slug" params={{ slug: "connection_guide" }} className="btn-secondary">
            {t("How to Connect")}
          </Link>
        </>
      )}
    </div>
  );
};

/** Says which beatmap the picture is from. */
const MostPlayed = ({ beatmap }: { beatmap: TrendingBeatmap }) => {
  const { t } = useI18n();
  return (
    <Link
      to="/b/$beatmapId"
      params={{ beatmapId: String(beatmap.beatmap_id) }}
      className="home-most-played"
      title={beatmap.song_name}
    >
      <span className="home-most-played-label">{t("Trending This Week")}</span>
      <span className="home-most-played-song">{splitSongName(beatmap.song_name).song}</span>
      <span className="home-most-played-count">
        {t("{{ count }} plays", { count: formatNumber(beatmap.play_count) })}
      </span>
    </Link>
  );
};

const OnlineCount = () => {
  const { t } = useI18n();
  const online = useOnlineCount();
  if (online === null) return null;
  return (
    <span className="online-count">
      <span className="pulse-dot" />
      {t("{{ count }} online", { count: formatNumber(online) })}
    </span>
  );
};
