import { Link } from "@tanstack/react-router";
import type { BeatmapScoresChoice } from "#/api/beatmaps";
import { Flag } from "#/components/Flag";
import { ModBadges } from "#/components/ModBadges";
import { PlusMark } from "#/components/PlusMark";
import { RankCell } from "#/components/RankCell";
import { TimeAgo } from "#/components/TimeAgo";
import { scoresRankedBy } from "#/domain/beatmaps";
import { formatNumber, formatPercent } from "#/domain/format";
import { replayUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import type { RankedScore } from "./rankedScores";

export const ScoreRow = ({ score, choice }: { score: RankedScore; choice: BeatmapScoresChoice }) => {
  const { t } = useI18n();
  const { rank, grade, user } = score;
  const values = { score: formatNumber(score.score), pp: `${formatNumber(Math.round(score.pp))}pp` };
  const rankedBy = scoresRankedBy(choice.variant);
  return (
    <tr>
      <RankCell rank={rank} />
      <th scope="row" className="ranking-name">
        <div className="ranking-who">
          <Flag country={user.country} className="ranking-flag" />
          <div>
            <div className="ranking-player">
              <Link
                to="/u/$user"
                params={{ user: String(user.id) }}
                search={{ mode: choice.mode, rx: choice.variant }}
                className="ranking-link"
              >
                {user.username}
              </Link>
              <PlusMark player={user} />
            </div>
          </div>
        </div>
      </th>
      <td className="beatmap-column beatmap-grade">
        <span className={`rank-${grade}`}>{grade.replace("HD", "+")}</span>
      </td>
      <td className="beatmap-column">{rankedBy === "pp" ? values.score : values.pp}</td>
      <td className="beatmap-column">{formatPercent(score.accuracy)}</td>
      <td className="beatmap-column">{formatNumber(score.max_combo)}x</td>
      <td className="beatmap-column">
        <ModBadges mods={score.mods} mode={choice.mode} />
      </td>
      <td className="beatmap-column">
        <TimeAgo date={new Date(score.time)} short />
      </td>
      <td className="beatmap-column">
        <a href={replayUrl(score.id)} className="beatmap-replay-link" title={t("Download Replay")}>
          <i className="fa-solid fa-download" aria-hidden="true" />
          {t("Get")}
        </a>
      </td>
      <td className="ranking-sorted">
        <span className="ranking-value">{values[rankedBy]}</span>
      </td>
    </tr>
  );
};
