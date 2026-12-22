import { ChoiceLink } from "#/components/ChoiceLink";
import { filterMods, modNamed, toggleMod } from "#/domain/mods";
import { useI18n } from "#/i18n/I18n";
import { addressOf, type PlayRanking, playsWith } from "./ranking";
import "#/components/ModBadges.css";
import "./ModFilterPicker.css";

/** Chooses which mods the top plays have: any, none, or exactly those that are switched on. */
export const ModFilterPicker = ({ ranking }: { ranking: PlayRanking }) => {
  const { t } = useI18n();
  const { mods } = ranking.choice;
  return (
    <div className="choice-group choice-group-inset mod-filter" role="group" aria-label={t("Mods")}>
      <ChoiceLink {...addressOf(playsWith(ranking))} chosen={!mods} className="choice">
        {t("All")}
      </ChoiceLink>
      <ChoiceLink {...addressOf(playsWith(ranking, []))} chosen={mods?.length === 0} className="choice">
        {t("No mods")}
      </ChoiceLink>
      {filterMods.map((mod) => {
        const { name, type } = modNamed(mod);
        return (
          <ChoiceLink
            key={mod}
            {...addressOf(playsWith(ranking, toggleMod(mods ?? [], mod)))}
            chosen={mods?.includes(mod) ?? false}
            className={`choice mod-choice mod-${type}`}
            title={name}
            aria-label={name}
          >
            {mod}
          </ChoiceLink>
        );
      })}
    </div>
  );
};
