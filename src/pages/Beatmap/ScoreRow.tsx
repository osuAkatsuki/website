import { Link } from "@tanstack/react-router";
import type { BeatmapScoresChoice } from "#/api/beatmaps";
import { Flag } from "#/components/Flag";
import { ModBadges } from "#/components/ModBadges";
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
  const values = { score: formatNumber(score.score), pp: `${score.pp.toFixed(0)}pp` };
  const rankedBy = scoresRankedBy(choice.variant);
  return (
    <tr>
      <RankCell rank={rank} />
      <th scope="row" className="ranking-name">
        <div className="ranking-who">
          <Flag country={user.country} className="ranking-flag" />
          <div>
            <Link
              to="/u/$user"
              params={{ user: String(user.id) }}
              search={{ mode: choice.mode, rx: choice.variant }}
              className="ranking-link"
            >
              {user.username}
            </Link>
            {/* Phones have no room for the columns. */}
            <span className="ranking-detail">
              <span className={`rank-${grade}`}>{grade.replace("HD", "+")}</span>{" "}
              {formatPercent(score.accuracy)}
            </span>
          </div>
        </div>
      </th>
      <td className="ranking-wide beatmap-grade">
        <span className={`rank-${grade}`}>{grade.replace("HD", "+")}</span>
      </td>
      <td className="ranking-wide">{rankedBy === "pp" ? values.score : values.pp}</td>
      <td className="ranking-wide">{formatPercent(score.accuracy)}</td>
      <td className="ranking-wide">{formatNumber(score.max_combo)}x</td>
      <td className="ranking-wide">
        <ModBadges mods={score.mods} mode={choice.mode} />
      </td>
      <td className="ranking-wide">
        <TimeAgo date={new Date(score.time)} short />
      </td>
      <td className="ranking-wide">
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
