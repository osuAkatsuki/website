import "#/styles/buttons.css";
import "./SubmitButton.css";

/** A form's button, on the right below its fields. The `Form` around it says if it's busy. */
export const SubmitButton = ({ children }: { children: string }) => (
  <div className="submit-row">
    <button type="submit" className="btn-primary btn-small">
      {children}
    </button>
  </div>
);
