import type { GivenStatus, StatusChange } from "#/api/statusChanges";
import { BeatmapName } from "#/components/BeatmapName";
import { Loading, LoadingRows } from "#/components/Loading";
import { TimeAgo } from "#/components/TimeAgo";
import { splitSongName } from "#/domain/beatmaps";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { useStatusChanges } from "#/queries/statusChanges";
import { LongList } from "./LongList";
import "./ScoreTable.css";
import "./StatusChanges.css";

/**
 * The beatmaps that a nominator ranked, loved or unranked. Most players never did, and have nothing here. So the
 * placeholder shows nothing either, and only keeps back what's below until it's known.
 */
export const StatusChanges = ({ playerId }: { playerId: number }) => (
  <Loading placeholder={<LoadingRows rows={0} />} failed={null}>
    <Changes playerId={playerId} />
  </Loading>
);

const useStatusNames = (): Record<GivenStatus, string> => {
  const { t } = useI18n();
  return { 0: t("Unranked"), 2: t("Ranked"), 5: t("Loved") };
};

/** The game's icons */
const icons: Record<GivenStatus, string> = { 0: "fa-question", 2: "fa-angles-up", 5: "fa-heart" };

const StatusIcon = ({ status }: { status: GivenStatus }) => (
  <i className={`fa-solid ${icons[status]} status-${status}`} aria-hidden="true" />
);

/** What nominators do the most comes first. */
const order: readonly GivenStatus[] = [2, 5, 0];

const Changes = ({ playerId }: { playerId: number }) => {
  const { t } = useI18n();
  const names = useStatusNames();
  const { changes, counts, ...pages } = useStatusChanges(playerId);
  if (changes.length === 0) return null;
  return (
    <section className="info-card profile-status-changes">
      <h2>{t("Nominations")}</h2>
      <ul className="status-change-counts">
        {order.map((status) => {
          const count = counts.find((other) => other.status === status);
          return (
            count && (
              <li key={status}>
                <StatusIcon status={status} /> {names[status]} <b>{formatNumber(count.beatmapsets)}</b>
              </li>
            )
          );
        })}
      </ul>
      <LongList isEmpty={false} {...pages}>
        <table className="profile-score-table">
          <thead>
            <tr>
              <th scope="col">{t("Beatmap")}</th>
              <th scope="col" className="status-change-time">
                {t("When")}
              </th>
            </tr>
          </thead>
          <tbody>
            {changes.map((change) => (
              <Change key={`${change.beatmapset_id} ${change.status}`} change={change} />
            ))}
          </tbody>
        </table>
      </LongList>
    </section>
  );
};

const Change = ({ change }: { change: StatusChange }) => {
  const { t } = useI18n();
  const names = useStatusNames();
  const { status, difficulties, changed_at: changedAt } = change;
  // With several difficulties, the name of one of them would look as if it were only that one.
  const beatmap = difficulties > 1 ? { ...change, song_name: splitSongName(change.song_name).song } : change;
  return (
    <tr>
      <th scope="row">
        <BeatmapName
          beatmap={beatmap}
          before={
            <span className="status-change-icon">
              <StatusIcon status={status} />
            </span>
          }
        >
          <span className="status-change-details">
            <span>{names[status]}</span>
            {difficulties > 1 && (
              <span>{t("Difficulties: {{ count }}", { count: formatNumber(difficulties) })}</span>
            )}
          </span>
        </BeatmapName>
      </th>
      <td className="status-change-time">
        {changedAt === null ? t("Date unknown") : <TimeAgo date={new Date(changedAt)} />}
      </td>
    </tr>
  );
};
