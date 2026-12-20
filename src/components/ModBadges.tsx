import { type Mod, modsOf, scoreMultiplier } from "#/domain/mods";
import type { Mode } from "#/domain/modes";
import { useI18n } from "#/i18n/I18n";
import "#/styles/hover-popup.css";
import "./ModBadges.css";

interface ModBadgesProps {
  /** The bits of the mods, as the API has them. */
  mods: number;
  mode: Mode;
}

/** The mods of a score, like keys in the colours that osu! has for them. Nothing if there are none. */
export const ModBadges = ({ mods: bits, mode }: ModBadgesProps) => {
  const { t } = useI18n();
  const mods = modsOf(bits);
  if (mods.length === 0) return null;
  const total = scoreMultiplier(mods, mode);

  const describe = (mod: Mod) => {
    const own = scoreMultiplier([mod], mode);
    if (own === undefined || total === undefined) return undefined;
    if (mods.length === 1) return `${own}x`;
    return t("{{ multiplier }}, all mods together {{ total }}", {
      multiplier: `${own}x`,
      total: `${total}x`,
    });
  };

  return (
    <span className="mods">
      {mods.map((mod) => (
        <span key={mod.acronym} className={`mod mod-${mod.type}`} role="img" aria-label={mod.name}>
          {mod.acronym}
          <span className="hover-popup" aria-hidden="true">
            <b>{mod.name}</b>
            <span>{describe(mod)}</span>
          </span>
        </span>
      ))}
    </span>
  );
};
