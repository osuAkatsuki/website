import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import type { ActivityPlay } from "#/api/homepage";
import { ChosenPart } from "#/components/ChosenPart";
import { LoadingRows } from "#/components/Loading";
import { ModBadges } from "#/components/ModBadges";
import { TimeAgo } from "#/components/TimeAgo";
import { formatPercent } from "#/domain/format";
import type { Mode, ModeChoice } from "#/domain/modes";
import { avatarUrl, coverUrl } from "#/domain/urls";
import { RichText, useI18n } from "#/i18n/I18n";
import { useActivity } from "#/queries/homepage";
import "#/styles/cards.css";
import "#/styles/tabs.css";
import "./Activity.css";

type Tab = "firstPlaces" | "highPp";

/** The newest first places, and recent plays that gave a lot of pp. */
export const Activity = ({ choice }: { choice: ModeChoice }) => {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("firstPlaces");

  return (
    <section className="info-card home-activity">
      <div className="tabs activity-tabs">
        <TabButton
          name={t("First Places")}
          chosen={tab === "firstPlaces"}
          onChoose={() => {
            setTab("firstPlaces");
          }}
        />
        <TabButton
          name={t("High PP")}
          chosen={tab === "highPp"}
          onChoose={() => {
            setTab("highPp");
          }}
        />
      </div>
      <ChosenPart choice={choice} placeholder={<LoadingRows rows={10} className="loading-plays" />}>
        {(shown) => <PlaysOfTab tab={tab} choice={shown} />}
      </ChosenPart>
    </section>
  );
};

const PlaysOfTab = ({ tab, choice }: { tab: Tab; choice: ModeChoice }) => {
  const { t } = useI18n();
  const { firstPlaces, highPp } = useActivity(choice);
  return tab === "firstPlaces" ? (
    <Plays
      plays={firstPlaces}
      mode={choice.mode}
      describe={(links) => <RichText text="{{ player }} claimed #1 on {{ map }}" values={links} />}
      none={t("No recent first places")}
    />
  ) : (
    <Plays
      plays={highPp}
      mode={choice.mode}
      describe={(links) => <RichText text="{{ player }} set {{ map }}" values={links} />}
      none={t("No high PP plays in the last 24h")}
    />
  );
};

interface TabButtonProps {
  name: string;
  chosen: boolean;
  onChoose: () => void;
}

const TabButton = ({ name, chosen, onChoose }: TabButtonProps) => (
  <button type="button" className={`tab${chosen ? " active" : ""}`} aria-pressed={chosen} onClick={onChoose}>
    {name}
  </button>
);

type Describe = (links: { player: ReactNode; map: ReactNode }) => ReactNode;

interface PlaysProps {
  plays: readonly ActivityPlay[];
  mode: Mode;
  describe: Describe;
  /** What to say if there are no plays. */
  none: string;
}

const Plays = ({ plays, mode, describe, none }: PlaysProps) =>
  plays.length === 0 ? (
    <p className="no-activity">{none}</p>
  ) : (
    plays.map((play) => (
      // Autopilot's scores have IDs that JavaScript rounds, so many plays would have the same.
      <Play
        key={`${play.userid} ${play.beatmap_id} ${play.time}`}
        play={play}
        mode={mode}
        describe={describe}
      />
    ))
  );

const Play = ({ play, mode, describe }: { play: ActivityPlay; mode: Mode; describe: Describe }) => {
  const player = (
    <Link to="/u/$user" params={{ user: String(play.userid) }} className="activity-player">
      {play.username}
    </Link>
  );
  const map = (
    <Link to="/b/$beatmapId" params={{ beatmapId: String(play.beatmap_id) }} className="activity-map">
      {play.song_name}
    </Link>
  );
  return (
    <div className="activity-item">
      <div className="activity-pictures">
        <img src={coverUrl(play.beatmapset_id, "card")} className="activity-cover" loading="lazy" alt="" />
        <img src={avatarUrl(play.userid)} className="activity-avatar" loading="lazy" alt="" />
      </div>
      <div className="activity-details">
        <div className="activity-row">
          <div className="activity-main">
            <span className="activity-action">{describe({ player, map })}</span>
          </div>
          <span className="activity-pp">{play.pp}pp</span>
        </div>
        <div className="activity-row">
          <div className="activity-meta">
            <ModBadges mods={play.mods} mode={mode} />
            <TimeAgo date={new Date(play.time)} />
          </div>
          <span className="activity-accuracy">{formatPercent(play.accuracy)}</span>
        </div>
      </div>
    </div>
  );
};
