import type { ReactNode, SubmitEvent } from "react";
import { useEarlySubmit } from "./earlySubmits";
import "#/styles/fields.css";

interface FormProps<Text extends string, Checkbox extends string> {
  id?: string;
  /** The names of the fields, whose values `onSubmit` gets. */
  fields: readonly Text[];
  /** The names of the checkboxes. `onSubmit` gets whether they're checked. */
  checkboxes?: readonly Checkbox[];
  onSubmit: (values: Record<Text, string> & Record<Checkbox, boolean>) => void;
  /** Whether what was submitted is being saved. Nothing can be submitted until then. */
  busy: boolean;
  children: ReactNode;
}

/** A form that hands over what was entered. The browser checks `required` and the like before that. */
export const Form = <Text extends string, Checkbox extends string = never>({
  id,
  fields,
  checkboxes = [],
  onSubmit,
  busy,
  children,
}: FormProps<Text, Checkbox>) => {
  const early = useEarlySubmit();
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !early["data-hydrated"]) return;
    const data = new FormData(event.currentTarget);
    const textOf = (name: string) => {
      const value = data.get(name);
      return typeof value === "string" ? value : "";
    };
    const texts = Object.fromEntries(fields.map((name) => [name, textOf(name)]));
    // Browsers leave out those that aren't checked.
    const checks = Object.fromEntries(checkboxes.map((name) => [name, data.has(name)]));
    onSubmit({ ...(texts as Record<Text, string>), ...(checks as Record<Checkbox, boolean>) });
  };
  return (
    <form
      {...early}
      id={id}
      // Without it, browsers put what was entered into the address if scripts are turned off.
      method="post"
      className={`ui form home-form${busy ? " loading" : ""}`}
      aria-busy={busy}
      onSubmit={submit}
    >
      {children}
    </form>
  );
};
