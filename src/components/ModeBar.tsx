import type { LinkProps } from "@tanstack/react-router";
import {
  chooseMode,
  isPlayable,
  modeNames,
  modes,
  variantNames,
  variants,
  type ModeChoice,
} from "#/domain/modes";
import { useI18n } from "#/i18n/I18n";
import { ChoiceLink } from "./ChoiceLink";
import "#/styles/choice-group.css";
import "./ModeBar.css";

interface ModeBarProps {
  chosen: ModeChoice;
  /** Returns where the page shows a mode of a variant. */
  linkTo: (choice: ModeChoice) => LinkProps;
  /** Leaves out the modes, for what only has one, such as a beatmap for taiko. */
  onlyVariants?: boolean;
}

/** The choice of a variant, such as Relax, and of a mode, on pages in the style of the homepage. */
export const ModeBar = ({ chosen: { mode, variant }, linkTo, onlyVariants = false }: ModeBarProps) => {
  const { t } = useI18n();
  return (
    <div className="mode-bar">
      <div className="choice-group" role="group" aria-label={t("Mods")}>
        {variants.map((other) => (
          <ChoiceLink
            key={other}
            // With another mode if the variant doesn't have this one.
            {...linkTo(chooseMode({ variant: other }, mode))}
            chosen={other === variant}
            className="choice"
          >
            {variantNames[other]}
          </ChoiceLink>
        ))}
      </div>
      {!onlyVariants && (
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
