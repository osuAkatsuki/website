/** A form's button, on the right below its fields. The `Form` around it says if it's busy. */
export const SubmitButton = ({ children }: { children: string }) => (
  <div style={{ textAlign: "right" }}>
    <button type="submit" className="ui blue button">
      {children}
    </button>
  </div>
);
