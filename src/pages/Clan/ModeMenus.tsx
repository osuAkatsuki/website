import type { LinkProps } from "@tanstack/react-router";
import { isPlayable, type ModeChoice, modeNames, modes, variantNames, variants } from "#/domain/modes";
import { ChoiceLink } from "#/components/ChoiceLink";

/** The modes, or vanilla, relax and autopilot. */
type ModeMenu = "modes" | "variants";

interface ModeMenusProps {
  chosen: ModeChoice;
  /** Returns where a choice leads. */
  linkTo: (choice: ModeChoice) => LinkProps;
  /** Which menus there are, from left to right. */
  menus: readonly ModeMenu[];
  /** Classes of each menu, such as "attached". */
  menuClassName?: string;
}

const looks = {
  modes: { width: "eleven", items: "four" },
  variants: { width: "five", items: "three" },
} as const;

/** The choice between the modes, and between vanilla, relax and autopilot. */
export const ModeMenus = ({ chosen, linkTo, menus, menuClassName = "" }: ModeMenusProps) => {
  const items = {
    modes: modes.map((mode) => ({ name: modeNames[mode], choice: { ...chosen, mode } })),
    variants: variants.map((variant) => ({ name: variantNames[variant], choice: { ...chosen, variant } })),
  };
  return (
    <div className="ui grid stackable">
      {menus.map((menu) => (
        <div key={menu} className={`${menus.length === 1 ? "sixteen" : looks[menu].width} wide column`}>
          <div className={`ui ${looks[menu].items} item ${menuClassName} menu`}>
            {items[menu].map(({ name, choice }) => (
              <ChoiceLink
                key={name}
                {...linkTo(choice)}
                chosen={choice.mode === chosen.mode && choice.variant === chosen.variant}
                available={isPlayable(choice.mode, choice.variant)}
                className="item"
              >
                {name}
              </ChoiceLink>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
