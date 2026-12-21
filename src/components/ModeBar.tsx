import type { LinkProps } from "@tanstack/react-router";
import {
  chooseMode,
  isPlayable,
  type Mode,
  modeNames,
  modes as allModes,
  type ModeChoice,
  variantNames,
  variants,
} from "#/domain/modes";
import { useI18n } from "#/i18n/I18n";
import { ChoiceLink } from "./ChoiceLink";
import "#/styles/choice-group.css";
import "./ModeBar.css";

interface ModeBarProps {
  chosen: ModeChoice;
  /** Returns where the page shows a mode of a variant. */
  linkTo: (choice: ModeChoice) => LinkProps;
  /**
   * The modes that there are to choose from, such as only taiko for a beatmap for taiko. With only one, there's no choice
   * of the mode, and the variants that it doesn't have can't be chosen.
   */
  modes?: readonly Mode[];
}

/** The choice of a variant, such as Relax, and of a mode, on pages in the style of the homepage. */
export const ModeBar = ({ chosen: { mode, variant }, linkTo, modes = allModes }: ModeBarProps) => {
  const { t } = useI18n();
  return (
    <div className="mode-bar">
      <div className="choice-group" role="group" aria-label={t("Mods")}>
        {variants.map((other) => {
          // With another mode if the variant doesn't have this one.
          const choice = chooseMode({ variant: other }, mode);
          return (
            <ChoiceLink
              key={other}
              {...linkTo(choice)}
              chosen={other === variant}
              available={choice.variant === other && modes.includes(choice.mode)}
              className="choice"
            >
              {variantNames[other]}
            </ChoiceLink>
          );
        })}
      </div>
      {modes.length > 1 && (
        <div className="choice-group" role="group" aria-label={t("Mode")}>
          {modes.map((other) => (
            <ChoiceLink
              key={other}
              {...linkTo({ mode: other, variant })}
              chosen={other === mode}
              available={isPlayable(other, variant)}
              className="choice"
            >
              {modeNames[other]}
            </ChoiceLink>
          ))}
        </div>
      )}
    </div>
  );
};
