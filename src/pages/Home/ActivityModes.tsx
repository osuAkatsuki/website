import { ChoiceLink } from "#/components/ChoiceLink";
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
import "./ActivityModes.css";

/** The choice of whose recent plays are shown. */
export const ActivityModes = ({ mode, variant }: ModeChoice) => {
  const { t } = useI18n();
  return (
    <div className="mode-selector-bar">
      <div className="mode-selector" role="group" aria-label={t("Mods")}>
        {variants.map((other) => (
          <ChoiceLink
            key={other}
            to="/"
            // Without the mode if the variant doesn't have it.
            search={{ mode: chooseMode({ variant: other }, mode).mode, rx: other }}
            chosen={other === variant}
            className="mode-btn"
          >
            {variantNames[other]}
          </ChoiceLink>
        ))}
      </div>
      <div className="mode-selector" role="group" aria-label={t("Mode")}>
        {modes.map((other) => (
          <ChoiceLink
            key={other}
            to="/"
            search={{ mode: other, rx: variant }}
            chosen={other === mode}
            available={isPlayable(other, variant)}
            className="mode-btn"
          >
            {modeNames[other]}
          </ChoiceLink>
        ))}
      </div>
    </div>
  );
};
