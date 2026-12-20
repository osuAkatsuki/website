import type { ComponentProps } from "react";

interface ActionButtonProps extends Omit<ComponentProps<"button">, "aria-busy" | "aria-disabled"> {
  className: string;
  /** Whether what it does is still going on. */
  busy: boolean;
}

/**
 * A button that changes something. While that goes on, it says so and can't be pressed again, but keeps the focus, which
 * it would lose with `disabled`.
 */
export const ActionButton = ({ busy, className, onClick, ...button }: ActionButtonProps) => (
  <button
    type="button"
    {...button}
    className={busy ? `${className} ${busyClass(className)}` : className}
    aria-busy={busy}
    aria-disabled={busy}
    onClick={
      busy
        ? (event) => {
            event.preventDefault();
          }
        : onClick
    }
  />
);

/** Those that look like buttons of Semantic UI get its spinner. All others, such as `plain` ones, are dimmed. */
const busyClass = (className: string) => (className.startsWith("ui ") ? "loading" : "disabled");
