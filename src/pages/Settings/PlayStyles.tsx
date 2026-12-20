import { useId } from "react";
import { useI18n } from "#/i18n/I18n";

interface PlayStylesProps {
  /** One bit for each, in the order below. */
  chosen: number;
  onChange: (chosen: number) => void;
}

/** What somebody plays with. */
export const PlayStyles = ({ chosen, onChange }: PlayStylesProps) => {
  const { t } = useI18n();
  const id = useId();
  // Their bits are stored, so the order can't change.
  const names = [
    t("Mouse"),
    t("Tablet"),
    t("Keyboard"),
    t("Touchscreen"),
    t("Spoon"),
    t("Leap motion"),
    t("Oculus rift"),
    t("Dick"),
    t("Eggplant"),
  ];
  return (
    <div className="ui three column doubling grid">
      {names.map((name, index) => {
        const bit = 1 << index;
        return (
          <div key={name} className="column">
            <div className="ui checkbox">
              <input
                type="checkbox"
                id={`${id}${index}`}
                checked={(chosen & bit) !== 0}
                onChange={() => {
                  onChange(chosen ^ bit);
                }}
              />
              <label htmlFor={`${id}${index}`}>{name}</label>
            </div>
          </div>
        );
      })}
    </div>
  );
};
