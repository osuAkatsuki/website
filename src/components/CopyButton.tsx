import { useState } from "react";
import { useI18n } from "#/i18n/I18n";
import "#/styles/buttons.css";

/** Copies a text, and says so until the page is left. */
export const CopyButton = ({ text, label }: { text: string; label?: string }) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn-secondary btn-small"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
        });
      }}
    >
      <span aria-live="polite">{copied ? t("Copied") : (label ?? t("Copy"))}</span>
    </button>
  );
};
