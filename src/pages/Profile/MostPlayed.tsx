import type { PlaysChoice } from "#/api/playerScores";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useMostPlayed } from "#/queries/playerScores";
import { BeatmapName } from "#/components/BeatmapName";
import { LongList } from "./LongList";
import "./ScoreTable.css";

/** The beatmaps that a player played the most, with how often. */
export const MostPlayed = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  const { played, hasMore, isLoadingMore, loadMore } = useMostPlayed(choice);
  return (
    <LongList
      isEmpty={played.length === 0}
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      loadMore={loadMore}
    >
      <table className="profile-score-table">
        <thead>
          <tr>
            <th scope="col">{t("Beatmap")}</th>
            <th scope="col" className="profile-score-pp">
              {t("Playcount")}
            </th>
          </tr>
        </thead>
        <tbody>
          {played.map(({ beatmap, playcount }) => (
            <tr key={beatmap.beatmap_id}>
              <th scope="row" className="profile-score-name">
                <BeatmapName beatmap={beatmap} />
              </th>
              <td className="profile-score-pp">
                <span className="profile-score-value">{formatNumber(playcount)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </LongList>
  );
};
