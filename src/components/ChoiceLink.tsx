import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

interface ChoiceLinkProps extends LinkProps {
  chosen: boolean;
  /** Some things don't go together, such as mania and relax. */
  available?: boolean;
  className: string;
  title?: string;
  "aria-label"?: string;
  onClick?: () => void;
  children: ReactNode;
}

/**
 * A link that chooses something on the page, such as a mode, and says whether it's chosen. The page stays where it was
 * scrolled to, and going back leads to the page before it, not through all choices.
 */
export const ChoiceLink = ({ chosen, available = true, className, ...link }: ChoiceLinkProps) => (
  <Link
    replace
    resetScroll={false}
    {...link}
    disabled={!available}
    // The router would mark it as current if its address were only a part of the page's.
    activeOptions={{ exact: true }}
    activeProps={{}}
    aria-current={chosen ? "true" : undefined}
    className={`${className}${chosen ? " active" : ""}${available ? "" : " disabled"}`}
  />
);
