import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import "./Menu.css";

interface MenuProps {
  title: ReactNode;
  children: ReactNode;
  className?: string;
  buttonClassName?: string;
}

/** A button that opens a list of links. Without other classes, it's for the navigation bar. */
export const Menu = ({ title, children, className = "item", buttonClassName = "plain" }: MenuProps) => {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("click", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("click", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={container} className={`ui dropdown ${className}${open ? " active visible" : ""}`}>
      <button
        ref={button}
        type="button"
        className={buttonClassName}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {title}
      </button>
      {/* A chosen link is another page, so the menu closes. The focus can't stay on a link that isn't shown. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- the links in it are what people click or press */}
      <div
        id={id}
        className="menu"
        onClick={() => {
          setOpen(false);
          button.current?.focus();
        }}
      >
        {children}
      </div>
    </div>
  );
};
