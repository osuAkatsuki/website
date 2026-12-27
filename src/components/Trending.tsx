import { Link } from "@tanstack/react-router";
import type { TrendingBeatmap } from "#/api/homepage";
import { splitSongName } from "#/domain/beatmaps";
import { formatNumber } from "#/domain/format";
import { coverUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import "#/styles/cards.css";
import "./Trending.css";

interface TrendingProps {
  title: string;
  beatmaps: readonly TrendingBeatmap[];
}

/** The beatmaps that are played the most, whatever the mode. */
export const Trending = ({ title, beatmaps }: TrendingProps) => {
  const { t } = useI18n();
  return (
    <section className="trending">
      <h2 className="page-heading">{title}</h2>
      {beatmaps.length === 0 && <p className="no-activity">{t("No trending maps")}</p>}
      <div className="trending-grid">
        {beatmaps.map((beatmap, index) => (
          <TrendingMap key={beatmap.beatmap_id} beatmap={beatmap} place={index + 1} />
        ))}
      </div>
    </section>
  );
};

const TrendingMap = ({ beatmap, place }: { beatmap: TrendingBeatmap; place: number }) => {
  const { t } = useI18n();
  const { song, difficulty } = splitSongName(beatmap.song_name);
  return (
    <Link
      to="/b/$beatmapId"
      params={{ beatmapId: String(beatmap.beatmap_id) }}
      className="trending-map"
      title={beatmap.song_name}
    >
      <span className="trending-picture">
        <img src={coverUrl(beatmap.beatmapset_id, "card")} className="trending-cover" loading="lazy" alt="" />
        <span className="trending-place">{place}</span>
      </span>
      <span className="trending-text">
        <span className="trending-name">{song}</span>
        <span className="trending-difficulty">{difficulty}</span>
        <span className="trending-plays">
          {t("{{ count }} plays", { count: formatNumber(beatmap.play_count) })}
        </span>
      </span>
    </Link>
  );
};
