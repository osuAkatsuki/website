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
    className={busy ? `${className} disabled` : className}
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
