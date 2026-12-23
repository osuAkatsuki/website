import type { BeatmapSearchChoice } from "#/api/beatmapSearch";
import { ChoiceLink } from "#/components/ChoiceLink";
import { addressWith } from "./address";

interface ToggleProps {
  choice: BeatmapSearchChoice;
  isOn: boolean;
  on: Partial<BeatmapSearchChoice>;
  off: Partial<BeatmapSearchChoice>;
  children: string;
}

/** Something that's either chosen or not. Following it changes that. */
export const Toggle = ({ choice, isOn, on, off, children }: ToggleProps) => (
  <ChoiceLink {...addressWith(choice, isOn ? off : on)} chosen={isOn} className="beatmap-search-toggle">
    <i className={isOn ? "fa-solid fa-square-check" : "fa-regular fa-square"} aria-hidden="true" /> {children}
  </ChoiceLink>
);
