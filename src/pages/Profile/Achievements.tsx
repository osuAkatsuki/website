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
import { Section } from "./Section";
import "#/styles/hover-popup.css";
import "./Achievements.css";

/** As many as fit into a row. */
const shownAtFirst = 8;

/** The medals that a player has. On your own profile, they're followed by those that you don't have yet. */
export const Achievements = ({ choice }: { choice: PlaysChoice }) => {
  const { t } = useI18n();
  return (
    <Section title={t("Achievements")}>
      <ChosenPart choice={choice} placeholder={<LoadingRows rows={1} className="loading-medals" />}>
        {/* With a key, all of them are only shown until somebody looks at another mode. */}
        {(shown) => <Medals key={hashKey([shown])} choice={shown} />}
      </ChosenPart>
    </Section>
  );
};

const Medals = ({ choice }: { choice: PlaysChoice }) => {
  const { t, language } = useI18n();
  const viewer = useSession();
  const achievements = useAchievements({ ...choice, all: viewer?.id === choice.playerId }, language);
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? achievements : achievements.slice(0, shownAtFirst);

  return (
    <>
      <div className="ui grid achivement-data">
        {visible.map((achievement) => (
          <Medal key={achievement.id} achievement={achievement} />
        ))}
        {visible.length === 0 && (
          <div className="ui sixteen wide column">
            <EmptyState
              title={t("No achievements unlocked")}
              description={t("Keep playing to unlock medals")}
            />
          </div>
        )}
      </div>
      {visible.length < achievements.length && (
        <div className="extra-block">
          <button
            type="button"
            className="show-button"
            onClick={() => {
              setShowAll(true);
            }}
          >
            {t("Load more")}
          </button>
        </div>
      )}
    </>
  );
};

const Medal = ({ achievement }: { achievement: Achievement }) => {
  const { t } = useI18n();
  const { name, description, icon, achieved } = achievement;
  const text = `${name}: ${description}`;
  return (
    <div className="ui two wide column medal">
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
    </div>
  );
};
