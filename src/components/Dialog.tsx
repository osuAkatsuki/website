import { type ReactNode, useLayoutEffect, useRef } from "react";
import { useI18n } from "#/i18n/I18n";
import "./Dialog.css";

interface DialogProps {
  label: string;
  /** `home` is the look of the homepage. Without it, it's the old one. */
  look?: "home";
  onClose: () => void;
  children: ReactNode;
}

/**
 * A popup over the page. Mount it to open it. The browser keeps the keyboard inside, closes it with Escape,
 * and gives the focus back afterwards.
 */
export const Dialog = ({ label, look, onClose, children }: DialogProps) => {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);

  // It has to be closed before React removes it, or the browser doesn't give the focus back.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => {
      element?.close();
    };
  }, []);

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- a click next to the popup closes it, as Escape does
    <dialog
      ref={dialog}
      className="popup-dialog"
      aria-label={label}
      onClose={(event) => {
        // The close of a cleanup arrives later. In development, React runs effects twice, so it's open again by then.
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`popup-dialog-content${look === "home" ? " home-look" : ""}`}>
        <button type="button" className="plain modal-close" aria-label={t("Close")} onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>
        {children}
      </div>
    </dialog>
  );
};
