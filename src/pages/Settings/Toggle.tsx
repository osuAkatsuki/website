import { useId } from "react";

interface ToggleProps {
  label: string;
  /** Explains it when somebody points at it. */
  title?: string;
  name: string;
  defaultChecked: boolean;
  onChange?: (checked: boolean) => void;
}

export const Toggle = ({ label, title, name, defaultChecked, onChange }: ToggleProps) => {
  const id = useId();
  return (
    <div className="ui toggle checkbox">
      <input
        type="checkbox"
        id={id}
        name={name}
        defaultChecked={defaultChecked}
        onChange={(event) => {
          onChange?.(event.target.checked);
        }}
      />
      <label htmlFor={id} title={title}>
        {label}
      </label>
    </div>
  );
};
