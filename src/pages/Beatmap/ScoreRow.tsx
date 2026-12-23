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
  const other = rankedBy === "pp" ? values.score : values.pp;
  const gradeText = <span className={`rank-${grade}`}>{grade.replace("HD", "+")}</span>;
  const accuracy = formatPercent(score.accuracy);
  const combo = `${formatNumber(score.max_combo)}x`;
  const mods = <ModBadges mods={score.mods} mode={choice.mode} />;
  const time = <TimeAgo date={new Date(score.time)} short />;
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
        <div className="beatmap-score-details">
          <span>{accuracy}</span>
          <span>{combo}</span>
          <span className="beatmap-phone-detail">{other}</span>
          <span className="beatmap-phone-detail">{time}</span>
          {mods}
        </div>
      </th>
      <td className="beatmap-column beatmap-grade beatmap-tablet-column">{gradeText}</td>
      <td className="beatmap-column beatmap-tablet-column">{other}</td>
      <td className="beatmap-column beatmap-wide-column">{accuracy}</td>
      <td className="beatmap-column beatmap-wide-column">{combo}</td>
      <td className="beatmap-column beatmap-wide-column">{mods}</td>
      <td className="beatmap-column beatmap-tablet-column">{time}</td>
      <td className="beatmap-column beatmap-tablet-column">
        <a href={replayUrl(score.id)} className="beatmap-replay-link" title={t("Download Replay")}>
          <i className="fa-solid fa-download" aria-hidden="true" />
          {t("Get")}
        </a>
      </td>
      <td className="ranking-sorted">
        <span className="ranking-value">{values[rankedBy]}</span>
        <div className="beatmap-phone-detail">{gradeText}</div>
      </td>
    </tr>
  );
};
