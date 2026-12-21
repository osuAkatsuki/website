import { type CSSProperties, useId } from "react";
import { mostMonths } from "#/domain/premium";
import { useI18n } from "#/i18n/I18n";
import "#/styles/choice-group.css";
import "./MonthsChoice.css";

/** What most people buy. The slider has everything else. */
const usualMonths = [1, 3, 6, 12, 24] as const;

interface MonthsChoiceProps {
  months: number;
  onChange: (months: number) => void;
}

/** Asks for how many months somebody wants Akatsuki+. */
export const MonthsChoice = ({ months, onChange }: MonthsChoiceProps) => {
  const { t } = useI18n();
  const id = useId();
  const chosen = { "--chosen": (months - 1) / (mostMonths - 1) } as CSSProperties;
  return (
    <div>
      <label className="premium-question" htmlFor={id}>
        {t("How many months?")}
      </label>
      <div className="choice-group choice-group-inset months-usual">
        {usualMonths.map((usual) => (
          <button
            key={usual}
            type="button"
            className={`choice${usual === months ? " active" : ""}`}
            aria-pressed={usual === months}
            onClick={() => {
              onChange(usual);
            }}
          >
            {usual}
          </button>
        ))}
      </div>
      <input
        type="range"
        id={id}
        className="months-slider"
        style={chosen}
        min={1}
        max={mostMonths}
        value={months}
        onChange={(event) => {
          onChange(event.target.valueAsNumber);
        }}
      />
    </div>
  );
};
