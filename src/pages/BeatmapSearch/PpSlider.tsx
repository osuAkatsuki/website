import { longestLength, mostBpm, mostPp, type Range } from "#/domain/searches";
import { formatLength } from "#/domain/format";
import { useI18n } from "#/i18n/I18n";
import { RangeSlider } from "./RangeSlider";

const colours = ["#4b7bff", "#b44bff"];

interface SliderProps {
  chosen: Range;
  onChoose: (range: Range) => void;
}

export const PpSlider = (props: SliderProps) => {
  const { t } = useI18n();
  return (
    <RangeSlider
      {...props}
      {...{ most: mostPp, step: 10, colours }}
      label={(pp) => `${pp}pp${pp === mostPp ? "+" : ""}`}
      names={{ both: t("pp"), min: t("Lowest pp"), max: t("Highest pp") }}
    />
  );
};

export const LengthSlider = (props: SliderProps) => {
  const { t } = useI18n();
  return (
    <RangeSlider
      {...props}
      {...{ most: longestLength, step: 10, colours }}
      label={(length) => `${formatLength(length)}${length === longestLength ? "+" : ""}`}
      names={{ both: t("Length"), min: t("Shortest length"), max: t("Longest length") }}
    />
  );
};

export const BpmSlider = (props: SliderProps) => {
  const { t } = useI18n();
  return (
    <RangeSlider
      {...props}
      {...{ most: mostBpm, step: 5, colours }}
      label={(bpm) => `${bpm}${bpm === mostBpm ? "+" : ""} ${t("BPM")}`}
      names={{ both: t("BPM"), min: t("Lowest BPM"), max: t("Highest BPM") }}
    />
  );
};
