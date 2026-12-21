import type { ModeChoice } from "#/domain/modes";
import { Link } from "@tanstack/react-router";
import { Content } from "#/components/Content";
import { Loading } from "#/components/Loading";
import { ModeBar } from "#/components/ModeBar";
import { TrustedHtml } from "#/components/TrustedHtml";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useHomepage, useOnlineCount } from "#/queries/homepage";
import { useSession } from "#/queries/session";
import { useWebsite } from "#/queries/website";
import { Activity } from "./Activity";
import { Trending } from "./Trending";
import "#/styles/buttons.css";
import "#/styles/hero.css";
import "./Home.css";

/** `activity` is the mode whose recent plays are shown. */
export const Home = ({ activity }: { activity: ModeChoice }) => {
  const { homepage_alert: alert } = useWebsite();
  const { trending_beatmaps: trending } = useHomepage();
  return (
    <Content>
      <Hero />
      <Numbers />
      {alert && (
        <div className="ui container homepage-alert">
          <TrustedHtml className="ui warning message" html={alert} />
        </div>
      )}
      <div className="homepage-main">
        <ModeBar
          chosen={activity}
          linkTo={({ mode, variant }) => ({ to: "/", search: { mode, rx: variant } })}
        />
        <div className="content-grid">
          <Activity choice={activity} />
          <Trending beatmaps={trending} />
        </div>
      </div>
    </Content>
  );
};

const Hero = () => {
  const { t } = useI18n();
  const user = useSession();
  return (
    <div className="hero-section hero-tall">
      <div className="hero-content">
        <h1 className="hero-title">
          <img
            src="/static/images/logos/wordmark.svg"
            alt="Akatsuki"
            className="hero-wordmark"
            width="1551"
            height="320"
          />
        </h1>
        <div className="hero-online">
          <Loading placeholder={null} failed={null}>
            <OnlineCount />
          </Loading>
        </div>
        <p className="hero-tagline">{t("The home of relaxed osu! gameplay")}</p>
        <div className="hero-buttons">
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
      </div>
    </div>
  );
};

const OnlineCount = () => {
  const { t } = useI18n();
  const online = useOnlineCount();
  if (online === null) return null;
  return (
    <>
      <span className="pulse-dot" />
      <span className="online-count">{t("{{ count }} online", { count: formatNumber(online) })}</span>
    </>
  );
};

/** As long as something hasn't been counted, it's about what it was when this was written. */
const Numbers = () => {
  const { t } = useI18n();
  const { players, scores, beatmaps, hours_played: hours } = useHomepage();
  return (
    <div className="stats-strip">
      <Stat value={players} estimate="100K+" label={t("players")} />
      <Stat value={scores} estimate="162M+" label={t("scores")} />
      <Stat value={beatmaps} estimate="280K+" label={t("beatmaps")} />
      <Stat value={hours} estimate="8M+" label={t("hours played")} />
    </div>
  );
};

const Stat = ({ value, estimate, label }: { value: number | null; estimate: string; label: string }) => (
  <div className="stat-item">
    <span className="stat-value">{value === null ? estimate : formatNumber(value)}</span>
    <span className="stat-label">{label}</span>
  </div>
);
