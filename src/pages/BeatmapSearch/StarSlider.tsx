import { mostStars, type Range } from "#/domain/searches";
import { starColourOnCards } from "#/domain/starRatings";
import { useI18n } from "#/i18n/I18n";
import { RangeSlider } from "./RangeSlider";

const step = 0.1;

const label = (stars: number) => `${stars === mostStars ? `${mostStars}+` : stars.toFixed(1)}★`;

const colours = Array.from({ length: mostStars + 1 }, (_, stars) => starColourOnCards(Math.max(stars, step)));

interface SliderProps {
  chosen: Range;
  onChoose: (range: Range) => void;
}

export const StarSlider = (props: SliderProps) => {
  const { t } = useI18n();
  return (
    <RangeSlider
      {...props}
      {...{ most: mostStars, step, label, colours }}
      names={{ both: t("Star Difficulty"), min: t("Fewest stars"), max: t("Most stars") }}
    />
  );
};
