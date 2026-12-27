import type { ModeChoice } from "#/domain/modes";
import { Announcement } from "#/components/Announcement";
import { ModeBar } from "#/components/ModeBar";
import { StatTile } from "#/components/StatTile";
import { Trending } from "#/components/Trending";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useHomepage } from "#/queries/homepage";
import { useWebsite } from "#/queries/website";
import { Activity } from "./Activity";
import { HomeHero } from "./HomeHero";
import { TopPlayers } from "./TopPlayers";
import "#/styles/hero.css";
import "./Home.css";

/** `activity` is the mode whose recent plays and best players are shown. */
export const Home = ({ activity }: { activity: ModeChoice }) => {
  const { t } = useI18n();
  const { homepage_alert: alert } = useWebsite();
  const { trending_beatmaps: trending } = useHomepage();
  return (
    <div className="homepage-main wide-main">
      <HomeHero beatmap={trending[0]} />
      {alert && <Announcement place="homepage" html={alert} />}
      <Numbers />
      <Trending title={t("Trending This Week")} beatmaps={trending} />
      <div>
        <ModeBar
          chosen={activity}
          linkTo={({ mode, variant }) => ({ to: "/", search: { mode, rx: variant } })}
        />
        <div className="home-columns">
          <Activity choice={activity} />
          <TopPlayers choice={activity} />
        </div>
      </div>
    </div>
  );
};

/** As long as something hasn't been counted, it's about what it was when this was written. */
const Numbers = () => {
  const { t } = useI18n();
  const { players, scores, beatmaps, hours_played: hours } = useHomepage();
  const shown = (value: number | null, estimate: string) => (value === null ? estimate : formatNumber(value));
  return (
    <dl className="stat-tiles home-numbers">
      <StatTile name={t("players")} value={shown(players, "100K+")} />
      <StatTile name={t("scores")} value={shown(scores, "162M+")} />
      <StatTile name={t("beatmaps")} value={shown(beatmaps, "280K+")} />
      <StatTile name={t("hours played")} value={shown(hours, "8M+")} />
    </dl>
  );
};
