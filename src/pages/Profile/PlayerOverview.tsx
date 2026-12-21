import { useState } from "react";
import type { HistoryKind } from "#/api/playerHistory";
import type { PlaysChoice } from "#/api/playerScores";
import type { Profile } from "#/api/profile";
import { PlayerHistory } from "./PlayerHistory";
import { StatTiles } from "./StatTiles";
import "./PlayerOverview.css";

interface PlayerOverviewProps {
  profile: Profile;
  choice: PlaysChoice;
}

/** The numbers that matter the most, and the history of the one that's chosen among them: the rank or the pp. */
export const PlayerOverview = ({ profile, choice }: PlayerOverviewProps) => {
  const [kind, setKind] = useState<HistoryKind>("rank");
  return (
    <div className="info-card profile-overview">
      <StatTiles profile={profile} choice={choice} kind={kind} onChooseKind={setKind} />
      <PlayerHistory choice={choice} kind={kind} />
    </div>
  );
};
