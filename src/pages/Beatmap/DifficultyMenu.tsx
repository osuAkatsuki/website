import type { Difficulty } from "#/api/beatmaps";
import { ChoiceLink } from "#/components/ChoiceLink";
import { Menu } from "#/components/Menu";
import { modeNames } from "#/domain/modes";
import { starColour, starTextColour } from "#/domain/starRatings";
import "#/styles/buttons.css";
import "./DifficultyMenu.css";

interface DifficultyMenuProps {
  difficulties: readonly Difficulty[];
  chosen: Difficulty;
}

/** The choice between the beatmaps of a beatmapset. */
export const DifficultyMenu = ({ difficulties, chosen }: DifficultyMenuProps) => (
  <Menu
    className="difficulty-menu"
    buttonClassName="btn-secondary btn-small difficulty-button"
    title={
      <>
        <DifficultyName difficulty={chosen} />
        <i className="fa-solid fa-caret-down" aria-hidden="true" />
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
      src={`/static/images/mode-icons/${mode}.webp`}
      className="difficulty-mode"
      alt={modeNames[mode]}
      width="32"
      height="32"
    />{" "}
    <span className="difficulty-name">{name}</span>{" "}
    <span
      className="difficulty-stars"
      style={{ background: starColour(stars), color: starTextColour(stars) }}
    >
      <i className="fa-solid fa-star" aria-hidden="true" /> {stars.toFixed(2)}
    </span>
  </>
);
