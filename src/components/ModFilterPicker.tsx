import type { LinkProps } from "@tanstack/react-router";
import { type FilterMod, type ModFilter, modNamed, toggleMod } from "#/domain/mods";
import { useI18n } from "#/i18n/I18n";
import { ChoiceLink } from "./ChoiceLink";
import "#/styles/edge-fade.css";
import "./ModBadges.css";
import "./ModFilterPicker.css";

interface ModFilterPickerProps {
  /** The mods that can be switched on. */
  possible: readonly FilterMod[];
  chosen: ModFilter | undefined;
  linkTo: (mods: ModFilter | undefined) => LinkProps;
}

/** Chooses mods: any, none, or exactly those that are switched on. */
export const ModFilterPicker = ({ possible, chosen, linkTo }: ModFilterPickerProps) => {
  const { t } = useI18n();
  return (
    <div className="choice-group choice-group-inset mod-filter edge-fade" role="group" aria-label={t("Mods")}>
      <ChoiceLink {...linkTo(undefined)} chosen={!chosen} className="choice">
        {t("All")}
      </ChoiceLink>
      <ChoiceLink {...linkTo([])} chosen={chosen?.length === 0} className="choice">
        {t("No mods")}
      </ChoiceLink>
      {possible.map((mod) => {
        const { name, type } = modNamed(mod);
        return (
          <ChoiceLink
            key={mod}
            {...linkTo(toggleMod(chosen ?? [], mod))}
            chosen={chosen?.includes(mod) ?? false}
            className={`choice mod-choice mod-${type}`}
            title={name}
          >
            {mod}
          </ChoiceLink>
        );
      })}
    </div>
  );
};
