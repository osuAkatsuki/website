import { type ReactNode, Suspense } from "react";
import everyIcon from "#/styles/icons/every.css?url";

interface EveryIconProps {
  /** Takes the space until the styles are there. The rest of the page doesn't wait for them. */
  placeholder: ReactNode;
  children: ReactNode;
}

/**
 * Around icons that people enter, which can be any. Every page only has those that our own code uses. The fonts are in
 * parts, and browsers load the ones that they need.
 */
export const EveryIcon = ({ placeholder, children }: EveryIconProps) => (
  <Suspense fallback={placeholder}>
    <link rel="stylesheet" href={everyIcon} precedence="icons" />
    {children}
  </Suspense>
);
