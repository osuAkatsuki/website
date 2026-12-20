import { Link } from "@tanstack/react-router";
import { Flag } from "#/components/Flag";
import { ModBadges } from "#/components/ModBadges";
import { TimeAgo } from "#/components/TimeAgo";
import { formatNumber, formatPercent } from "#/domain/format";
import type { Mode } from "#/domain/modes";
import { replayUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import type { RankedScore } from "./rankedScores";

export const ScoreRow = ({ score, mode }: { score: RankedScore; mode: Mode }) => {
  const { t } = useI18n();
  const { rank, grade, user } = score;
  return (
    <tr className="l-player">
      <td>#{rank}</td>
      <td>
        <Link to="/u/$user" params={{ user: String(user.id) }} title={t("View profile")}>
          <Flag country={user.country} className="new-flag fixed--flag--margin" /> {user.username}
        </Link>
      </td>
      <td className="center aligned">
        <span className={`rank-${grade} rank--bmap--font`}>{grade.replace("HD", "+")}</span>
      </td>
      <td className="center aligned">{formatNumber(score.score)}</td>
      <td className="center aligned">{formatPercent(score.accuracy)}</td>
      <td className="center aligned">{formatNumber(score.max_combo)}x</td>
      <td className="center aligned">{score.pp.toFixed(0)}pp</td>
      <td className="center aligned">
        <ModBadges mods={score.mods} mode={mode} />
      </td>
      <td className="center aligned">
        <TimeAgo date={new Date(score.time)} short />
      </td>
      <td className="center aligned">
        <a href={replayUrl(score.id)} title={t("Download Replay")}>
          <i className="fa-solid fa-download icon" />
          {t("Get")}
        </a>
      </td>
    </tr>
  );
};
