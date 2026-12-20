import { Link } from "@tanstack/react-router";
import type { TrendingBeatmap } from "#/api/homepage";
import { coverUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import "./Trending.css";

export const Trending = ({ beatmaps }: { beatmaps: readonly TrendingBeatmap[] }) => {
  const { t } = useI18n();
  return (
    <div className="trending-column">
      <div className="trending-card">
        <h2 className="trending-title">{t("Trending This Week")}</h2>
        <div className="trending-grid">
          {beatmaps.length === 0 && <p className="no-activity">{t("No trending maps")}</p>}
          {beatmaps.map((beatmap) => (
            <Link
              key={beatmap.beatmap_id}
              to="/b/$beatmapId"
              params={{ beatmapId: String(beatmap.beatmap_id) }}
              className="trending-map"
            >
              <img
                src={coverUrl(beatmap.beatmapset_id, "card")}
                className="trending-bg"
                loading="lazy"
                alt=""
              />
              <div className="trending-overlay">
                <span className="trending-name">{beatmap.song_name}</span>
                <span className="trending-plays">
                  {t("{{ count }} plays", { count: beatmap.play_count })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
