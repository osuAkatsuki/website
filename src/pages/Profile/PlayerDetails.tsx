import type { PlaysChoice } from "#/api/playerScores";
import { type Profile, type Statistics, statisticsOf } from "#/api/profile";
import { Fact } from "#/components/Fact";
import { formatNumber } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import "#/styles/facts.css";
import "#/styles/grades.css";
import "./PlayerDetails.css";

interface PlayerDetailsProps {
  profile: Profile;
  choice: PlaysChoice;
}

/** The numbers that the tiles at the top don't have, the level, and how many scores got which grade. */
export const PlayerDetails = ({ profile, choice }: PlayerDetailsProps) => {
  const { t } = useI18n();
  const statistics = statisticsOf(profile, choice.mode, choice.variant);
  return (
    <>
      <section className="info-card profile-details">
        <h2>{t("Details")}</h2>
        <dl className="facts profile-facts">
          <Fact name={t("Ranked score")}>{formatNumber(statistics.ranked_score)}</Fact>
          <Fact name={t("Total score")}>{formatNumber(statistics.total_score)}</Fact>
          <Fact name={t("Total hits")}>{formatNumber(statistics.total_hits)}</Fact>
          <Fact name={t("Replays watched")}>{formatNumber(statistics.replays_watched)}</Fact>
        </dl>
        <Level level={statistics.level} />
      </section>
      <section className="info-card profile-grades">
        <h2>{t("Grades")}</h2>
        <Grades grades={statistics.grades} />
      </section>
    </>
  );
};

/** How far the next level is */
const Level = ({ level }: { level: number }) => {
  const { t } = useI18n();
  const reached = Math.floor(level);
  const progress = Math.floor((level - reached) * 100);
  return (
    <div className="profile-level">
      <div className="profile-level-names">
        <span>{t("Level {{ level }}", { level: reached })}</span>
        <span>{t("{{ percent }}% to {{ level }}", { percent: progress, level: reached + 1 })}</span>
      </div>
      <progress max={100} value={progress} aria-label={t("Level {{ level }}", { level: reached + 1 })} />
    </div>
  );
};

const Grades = ({ grades }: { grades: Statistics["grades"] }) => {
  const shown = [
    { grade: "SSHD", label: "SS", count: grades.xh_count },
    { grade: "SS", label: "SS", count: grades.x_count },
    { grade: "SHD", label: "S", count: grades.sh_count },
    { grade: "S", label: "S", count: grades.s_count },
    { grade: "A", label: "A", count: grades.a_count },
  ];
  return (
    <>
      <div className="profile-grade-bar" aria-hidden="true">
        {shown.map(
          ({ grade, count }) =>
            count > 0 && <span key={grade} className={`rank-${grade}`} style={{ flexGrow: count }} />,
        )}
      </div>
      <ul className="profile-grade-counts">
        {shown.map(({ grade, label, count }) => (
          <li key={grade}>
            <span className={`profile-grade rank-${grade}`}>{label}</span>
            {formatNumber(count)}
          </li>
        ))}
      </ul>
    </>
  );
};
