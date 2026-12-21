import { type ReactNode, useId } from "react";
import { useI18n } from "#/i18n/I18n";
import { ActionButton } from "./ActionButton";
import { Form } from "./Form";
import "#/styles/buttons.css";
import "#/styles/cards.css";
import "#/styles/fields.css";
import "./FormCard.css";

interface FormCardProps<Name extends string> {
  /** What it's for, above the form. */
  introduction?: ReactNode;
  fields: readonly Name[];
  onSubmit: (values: Record<Name, string>) => void;
  busy: boolean;
  /** Whether something that was entered can't be submitted like this. */
  invalid?: boolean;
  children: ReactNode;
}

/** A page's only form, with its button below, such as the one for logging in. */
export const FormCard = <Name extends string>({
  introduction,
  busy,
  invalid = false,
  ...form
}: FormCardProps<Name>) => {
  const { t } = useI18n();
  const id = useId();
  return (
    <section className="info-card form-card home-fields">
      {introduction && <p>{introduction}</p>}
      <Form id={id} busy={busy} {...form} />
      <ActionButton
        type="submit"
        form={id}
        className="btn-primary form-card-submit"
        busy={busy}
        disabled={invalid}
      >
        {t("Submit")}
      </ActionButton>
    </section>
  );
};
