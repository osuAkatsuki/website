import type { PlaysChoice } from "#/api/playerScores";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useMostPlayed } from "#/queries/playerScores";
import { BeatmapName } from "./BeatmapName";
import { LongList } from "./LongList";
import "#/styles/ranking-table.css";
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
      <table className="ranking-table profile-score-table">
        <thead>
          <tr>
            <th scope="col" className="ranking-name">
              {t("Beatmap")}
            </th>
            <th scope="col" className="ranking-sorted">
              {t("Playcount")}
            </th>
          </tr>
        </thead>
        <tbody>
          {played.map(({ beatmap, playcount }) => (
            <tr key={beatmap.beatmap_id}>
              <th scope="row" className="ranking-name">
                <BeatmapName beatmap={beatmap} />
              </th>
              <td className="ranking-sorted">
                <span className="ranking-value">{formatNumber(playcount)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </LongList>
  );
};
