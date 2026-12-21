import { hashKey } from "@tanstack/react-query";
import { useState } from "react";
import type { PlaysChoice } from "#/api/playerScores";
import type { Achievement } from "#/api/profile";
import { ChosenPart } from "#/components/ChosenPart";
import { EmptyState } from "#/components/EmptyState";
import { LoadingRows } from "#/components/Loading";
import { medalUrl } from "#/domain/urls";
import { useI18n } from "#/i18n/I18n";
import { useAchievements } from "#/queries/profile";
import { useSession } from "#/queries/session";
import "#/styles/hover-popup.css";
import "#/styles/buttons.css";
import "./Achievements.css";

/** Two rows of them. */
const shownAtFirst = 10;

/** The medals that a player has. On your own profile, they're followed by those that you don't have yet. */
export const Achievements = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  return (
    <section className="info-card profile-medals">
      <h2>{t("Medals")}</h2>
      <ChosenPart choice={choice} placeholder={<LoadingRows rows={1} className="loading-medals" />}>
        {/* With a key, all of them are only shown until somebody looks at another mode. */}
        {(shown) => <Medals key={hashKey([shown])} choice={shown} />}
      </ChosenPart>
    </section>
  );
};

const Medals = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const viewer = useSession();
  const achievements = useAchievements({ ...choice, all: viewer?.id === choice.playerId }, language);
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? achievements : achievements.slice(0, shownAtFirst);

  if (achievements.length === 0) {
    return (
      <EmptyState title={t("No achievements unlocked")} description={t("Keep playing to unlock medals")} />
    );
  }
  return (
    <>
      <ul className="profile-medal-grid">
        {visible.map((achievement) => (
          <Medal key={achievement.id} achievement={achievement} />
        ))}
      </ul>
      {visible.length < achievements.length && (
        <button
          type="button"
          className="btn-secondary btn-small profile-medals-all"
          onClick={() => {
            setShowAll(true);
          }}
        >
          {t("All {{ count }}", { count: achievements.length })}
        </button>
      )}
    </>
  );
};

const Medal = ({ achievement }: { achievement: Achievement }) => {
  const { t } = useI18n();
  const { name, description, icon, achieved } = achievement;
  const text = `${name}: ${description}`;
  return (
    <li className="medal">
      <img
        src={medalUrl(icon)}
        alt={achieved ? text : `${text} (${t("not unlocked yet")})`}
        className={achieved ? undefined : "locked-achievement"}
        width="193"
        height="210"
        loading="lazy"
      />
      <div className="hover-popup" aria-hidden="true">
        <b>{name}</b>
        <span>{description}</span>
      </div>
    </li>
  );
};
