import { type ReactNode, useId } from "react";

interface SelectFieldProps {
  label: string;
  name: string;
  defaultValue: string | number;
  /** The options. */
  children: ReactNode;
}

/** A labelled list to choose from, like `Field` for everything else. */
export const SelectField = ({ label, ...select }: SelectFieldProps) => {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} {...select} />
    </div>
  );
};
