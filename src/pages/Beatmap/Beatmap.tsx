import { hashKey } from "@tanstack/react-query";
import type { Beatmapset, BeatmapScoresChoice, Difficulty } from "#/api/beatmaps";
import { Content } from "#/components/Content";
import { ChosenPart } from "#/components/ChosenPart";
import { LoadingRows } from "#/components/Loading";
import { ModeMenus } from "#/components/ModeMenus";
import { hasOtherModes } from "#/domain/beatmaps";
import { coverUrl } from "#/domain/urls";
import { BeatmapInfo } from "./BeatmapInfo";
import { DifficultyMenu } from "./DifficultyMenu";
import { ScoreTable } from "./ScoreTable";

interface BeatmapProps {
  set: Beatmapset;
  /** The one of the beatmapset that was chosen. */
  difficulty: Difficulty;
  scoresChoice: BeatmapScoresChoice;
}

export const Beatmap = ({ set, difficulty, scoresChoice }: BeatmapProps) => {
  // Browsers load the picture again when it was changed.
  const cover = `${coverUrl(set.id)}?${Date.parse(set.updated_at) / 1000}` as const;
  return (
    <Content heading={{ title: `${set.artist} - ${set.title}`, picture: cover }}>
      <div className="ui container">
        <DifficultyMenu difficulties={set.difficulties} chosen={difficulty} />
        <div className="ui segments">
          <div className="ui segment">
            <BeatmapInfo set={set} difficulty={difficulty} />
          </div>
        </div>
        <div className="akat-box ui segment">
          {/* Beatmaps for mania are only played in mania, and only in vanilla. */}
          {difficulty.mode !== 3 && (
            <ModeMenus
              chosen={scoresChoice}
              menus={hasOtherModes(difficulty.mode) ? ["variants", "modes"] : ["variants"]}
              linkTo={({ mode, variant }) => ({
                to: "/b/$beatmapId",
                params: { beatmapId: String(scoresChoice.beatmapId) },
                search: { mode, rx: variant },
              })}
            />
          )}
          <ChosenPart
            choice={{ ...scoresChoice, maxCombo: difficulty.max_combo }}
            placeholder={<LoadingRows rows={12} />}
          >
            {({ maxCombo, ...shown }) => (
              <ScoreTable key={hashKey([shown])} choice={shown} maxCombo={maxCombo} />
            )}
          </ChosenPart>
        </div>
      </div>
    </Content>
  );
};
