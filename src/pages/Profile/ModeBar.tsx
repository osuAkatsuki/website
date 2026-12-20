import type { PlaysChoice } from "#/api/playerScores";
import { ChoiceLink } from "#/components/ChoiceLink";
import { isPlayable, type ModeChoice, modeNames, modes, variantNames, variants } from "#/domain/modes";
import "./ModeBar.css";

/** The choice between the modes, and between vanilla, relax and autopilot. */
export const ModeBar = ({ choice: { playerId, mode, variant } }: { choice: PlaysChoice }) => {
  const propsFor = (other: ModeChoice) => ({
    to: "/u/$user" as const,
    params: { user: String(playerId) },
    search: { mode: other.mode, rx: other.variant },
    chosen: other.mode === mode && other.variant === variant,
    available: isPlayable(other.mode, other.variant),
    className: "simple-banner-switch",
  });
  return (
    <div className="ui container segment bar margin">
      <div className="ui container">
        <div className="bar-selection">
          <div className="select-left">
            {modes.map((other) => (
              <ChoiceLink key={other} {...propsFor({ mode: other, variant })}>
                {modeNames[other]}
              </ChoiceLink>
            ))}
          </div>
          <div className="select-right">
            {variants.map((other) => (
              <ChoiceLink key={other} {...propsFor({ mode, variant: other })}>
                {variantNames[other]}
              </ChoiceLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
