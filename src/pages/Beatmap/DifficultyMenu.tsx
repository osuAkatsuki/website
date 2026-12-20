import type { Difficulty } from "#/api/beatmaps";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Menu } from "#/components/Menu";
import { modeNames } from "#/domain/modes";
import "./DifficultyMenu.css";

interface DifficultyMenuProps {
  difficulties: readonly Difficulty[];
  chosen: Difficulty;
}

/** The choice between the beatmaps of a beatmapset. */
export const DifficultyMenu = ({ difficulties, chosen }: DifficultyMenuProps) => (
  <Menu
    className="floating difficulty-menu"
    buttonClassName="ui labeled icon button"
    title={
      <>
        <i className="fa-solid fa-caret-down icon" />
        <DifficultyName difficulty={chosen} />
      </>
    }
  >
    {difficulties.map((difficulty) => (
      <ChoiceLink
        key={difficulty.beatmap_id}
        to="/b/$beatmapId"
        params={{ beatmapId: String(difficulty.beatmap_id) }}
        search={(search) => search}
        chosen={difficulty === chosen}
        className="item"
      >
        <DifficultyName difficulty={difficulty} />
      </ChoiceLink>
    ))}
  </Menu>
);

const DifficultyName = ({ difficulty: { mode, name, stars } }: { difficulty: Difficulty }) => (
  <>
    <img
      src={`/static/images/modes/${mode}.webp`}
      className="modes-icons"
      alt={modeNames[mode]}
      width="52"
      height="52"
    />{" "}
    {name} ( <i className="fa-solid fa-star" /> {stars.toFixed(2)})
  </>
);
