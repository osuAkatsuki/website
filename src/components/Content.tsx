import type { ReactNode } from "react";
import { Heading, type HeadingProps } from "./Heading";

interface ContentProps {
  /** The title on top of the page. Pages without it have their own <h1>. */
  heading?: HeadingProps;
  children: ReactNode;
}

/** A page's heading and what's below it. */
export const Content = ({ heading, children }: ContentProps) => (
  <>
    {heading && <Heading {...heading} />}
    {children}
  </>
);
